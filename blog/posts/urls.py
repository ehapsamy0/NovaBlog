# posts/urls.py
from django.urls import path
from .views import (
    PostListCreateAPIView,
    PostRetrieveUpdateDestroyAPIView,
    CategoryListAPIView,
    TagListAPIView,
)

urlpatterns = [
    path("", PostListCreateAPIView.as_view(), name="post-list-create"),
    path("categories/", CategoryListAPIView.as_view(), name="category-list"),
    path("tags/", TagListAPIView.as_view(), name="tag-list"),
    path("<slug:slug>/", PostRetrieveUpdateDestroyAPIView.as_view(), name="post-detail"),
]
