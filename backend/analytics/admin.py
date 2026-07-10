from django.contrib import admin
from .models import UploadedFile, ChatMessage


@admin.register(UploadedFile)
class UploadedFileAdmin(admin.ModelAdmin):
    list_display = ("original_name", "owner", "size_bytes", "uploaded_at")
    list_filter = ("owner",)
    search_fields = ("original_name",)


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ("file", "role", "created_at")
    list_filter = ("role",)
