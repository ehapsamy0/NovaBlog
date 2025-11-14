# accounts/urls.py
from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .views import RegisterAPIView, MeAPIView

urlpatterns = [
    # Register
    path("register/", RegisterAPIView.as_view(), name="auth-register"),

    # Login → returns access + refresh
    path("login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),

    # Refresh access token
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # Current user
    path("me/", MeAPIView.as_view(), name="auth-me"),
]
