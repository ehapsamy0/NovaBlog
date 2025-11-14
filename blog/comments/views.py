from rest_framework import generics, permissions

from .models import Comment
from .serializers import CommentReadSerializer, CommentWriteSerializer
from . import services as comment_services


class IsCommentOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user or request.user.is_staff


class PostCommentListCreateAPIView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        post_id = self.kwargs["post_id"]
        return comment_services.get_comments_for_post(post_id=post_id)

    def get_serializer_class(self):
        if self.request.method == "GET":
            return CommentReadSerializer
        return CommentWriteSerializer

    def perform_create(self, serializer):
        post_id = self.kwargs["post_id"]
        comment = comment_services.create_comment_for_post(
            post_id=post_id,
            user=self.request.user if self.request.user.is_authenticated else None,
            validated_data=serializer.validated_data,
        )
        serializer.instance = comment


class CommentRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsCommentOwnerOrReadOnly]
    serializer_class = CommentReadSerializer

    def get_queryset(self):
        return comment_services.get_comment_base_queryset()

    def get_serializer_class(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return CommentReadSerializer
        return CommentWriteSerializer
