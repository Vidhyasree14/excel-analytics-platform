from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from .models import UploadedFile, ChatMessage
from .serializers import RegisterSerializer, UploadedFileSerializer, ChatMessageSerializer
from . import utils


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class FileListCreateView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        files = UploadedFile.objects.filter(owner=request.user)
        return Response(UploadedFileSerializer(files, many=True).data)

    def post(self, request):
        upload = request.FILES.get("file")
        if not upload:
            return Response({"detail": "No file provided."}, status=status.HTTP_400_BAD_REQUEST)

        allowed_ext = (".xlsx", ".xls", ".csv")
        if not upload.name.lower().endswith(allowed_ext):
            return Response(
                {"detail": "Unsupported file type. Upload .xlsx, .xls, or .csv."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        instance = UploadedFile.objects.create(
            owner=request.user,
            file=upload,
            original_name=upload.name,
            size_bytes=upload.size,
        )
        try:
            sheet_names = utils.get_sheet_names(instance.file)
        except Exception as exc:
            instance.delete()
            return Response({"detail": f"Could not parse file: {exc}"}, status=status.HTTP_400_BAD_REQUEST)

        instance.sheet_names = sheet_names
        instance.save(update_fields=["sheet_names"])
        return Response(UploadedFileSerializer(instance).data, status=status.HTTP_201_CREATED)


class FileDetailView(APIView):
    def get(self, request, pk):
        f = get_object_or_404(UploadedFile, pk=pk, owner=request.user)
        return Response(UploadedFileSerializer(f).data)

    def delete(self, request, pk):
        f = get_object_or_404(UploadedFile, pk=pk, owner=request.user)
        f.file.delete(save=False)
        f.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def _load_df(request, pk):
    f = get_object_or_404(UploadedFile, pk=pk, owner=request.user)
    sheet = request.query_params.get("sheet")
    df = utils.load_dataframe(f.file, sheet_name=sheet)
    return f, df


class SummaryView(APIView):
    def get(self, request, pk):
        f, df = _load_df(request, pk)
        summary = utils.compute_summary(df, f.size_bytes)
        return Response(summary)


class StatsView(APIView):
    def get(self, request, pk):
        f, df = _load_df(request, pk)
        return Response(utils.compute_column_stats(df))


class PreviewView(APIView):
    def get(self, request, pk):
        f, df = _load_df(request, pk)
        return Response(utils.dataframe_preview(df))


class ChartView(APIView):
    def get(self, request, pk):
        f, df = _load_df(request, pk)
        chart_type = request.query_params.get("type")
        column = request.query_params.get("column")

        if chart_type == "histogram":
            return Response(utils.compute_histogram(df, column))
        if chart_type == "box":
            return Response(utils.compute_boxplot(df, column))
        if chart_type == "category":
            return Response(utils.compute_category_breakdown(df, column))
        if chart_type == "correlation":
            return Response(utils.compute_correlation(df))
        return Response({"detail": "Unknown chart type."}, status=status.HTTP_400_BAD_REQUEST)


def _ask_gemini(system_prompt, messages):
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    # Gemini's chat history excludes the final message, which is sent separately.
    history = [
        types.Content(role="user" if m["role"] == "user" else "model", parts=[types.Part.from_text(text=m["content"])])
        for m in messages[:-1]
    ]
    chat = client.chats.create(
        model="gemini-flash-latest",
        config=types.GenerateContentConfig(system_instruction=system_prompt),
        history=history,
    )
    resp = chat.send_message(messages[-1]["content"])
    return resp.text


def _ask_anthropic(system_prompt, messages):
    import anthropic

    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    resp = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1000,
        system=system_prompt,
        messages=messages,
    )
    return "".join(block.text for block in resp.content if block.type == "text")


class AIInsightView(APIView):
    def post(self, request, pk):
        f = get_object_or_404(UploadedFile, pk=pk, owner=request.user)
        question = request.data.get("question", "").strip()
        sheet = request.data.get("sheet")
        if not question:
            return Response({"detail": "question is required."}, status=status.HTTP_400_BAD_REQUEST)

        provider = settings.AI_PROVIDER
        if provider == "gemini" and not settings.GEMINI_API_KEY:
            return Response(
                {"detail": "GEMINI_API_KEY is not configured on the server. "
                            "Get a free key at aistudio.google.com/apikey and add it to backend/.env."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        if provider == "anthropic" and not settings.ANTHROPIC_API_KEY:
            return Response(
                {"detail": "ANTHROPIC_API_KEY is not configured on the server. "
                            "Add it to backend/.env to enable AI insights."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        df = utils.load_dataframe(f.file, sheet_name=sheet)
        summary = utils.compute_summary(df, f.size_bytes)
        stats = utils.compute_column_stats(df)
        context = utils.build_ai_context(df, summary, stats)

        ChatMessage.objects.create(file=f, role="user", content=question)

        system_prompt = (
            "You are a data analyst assistant embedded in an Excel/CSV analytics dashboard. "
            "You are given a compact statistical summary of the user's uploaded dataset "
            "(not the raw data). Answer questions about the dataset, point out patterns, "
            "and give clear, concrete, business-relevant insights. Be concise.\n\n"
            f"Dataset context:\n{context}"
        )
        history = ChatMessage.objects.filter(file=f).order_by("created_at")[:20]
        messages = [{"role": m.role, "content": m.content} for m in history if m.role in ("user", "assistant")]

        try:
            if provider == "gemini":
                answer = _ask_gemini(system_prompt, messages)
            else:
                answer = _ask_anthropic(system_prompt, messages)
        except Exception as exc:
            return Response({"detail": f"AI request failed: {exc}"}, status=status.HTTP_502_BAD_GATEWAY)

        ChatMessage.objects.create(file=f, role="assistant", content=answer)
        return Response({"answer": answer})


class ChatHistoryView(APIView):
    def get(self, request, pk):
        f = get_object_or_404(UploadedFile, pk=pk, owner=request.user)
        messages = ChatMessage.objects.filter(file=f)
        return Response(ChatMessageSerializer(messages, many=True).data)
