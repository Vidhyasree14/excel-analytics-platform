from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    path("auth/register/", views.RegisterView.as_view(), name="register"),
    path("auth/login/", TokenObtainPairView.as_view(), name="login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    path("files/", views.FileListCreateView.as_view(), name="file-list-create"),
    path("files/<int:pk>/", views.FileDetailView.as_view(), name="file-detail"),
    path("files/<int:pk>/summary/", views.SummaryView.as_view(), name="file-summary"),
    path("files/<int:pk>/stats/", views.StatsView.as_view(), name="file-stats"),
    path("files/<int:pk>/preview/", views.PreviewView.as_view(), name="file-preview"),
    path("files/<int:pk>/chart/", views.ChartView.as_view(), name="file-chart"),
    path("files/<int:pk>/ai/", views.AIInsightView.as_view(), name="file-ai"),
    path("files/<int:pk>/chat/", views.ChatHistoryView.as_view(), name="file-chat"),
]
