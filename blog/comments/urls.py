# comments/urls.py
from django.urls import path
from .views import (
    PostCommentListCreateAPIView,
    CommentRetrieveUpdateDestroyAPIView,
)

urlpatterns = [
    path(
        "<int:post_id>/comments/",
        PostCommentListCreateAPIView.as_view(),
        name="post-comments-list-create",
    ),
    path(
        "<int:pk>/",
        CommentRetrieveUpdateDestroyAPIView.as_view(),
        name="comment-detail",
    ),
]
