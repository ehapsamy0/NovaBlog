# comments/serializers.py
from rest_framework import serializers
from .models import Comment


# ---------- COMMENT READ SERIALIZER ----------

class CommentReadSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Comment
        fields = [
            "id",
            "user_name",
            "name",        # in case of guest comment
            "content",
            "is_approved",
            "created_at",
        ]


# ---------- COMMENT WRITE SERIALIZER ----------

class CommentWriteSerializer(serializers.ModelSerializer):
    """
    post is usually taken from URL (post_id / post_slug), user from request.user.
    We keep only content + optional name here.
    """

    class Meta:
        model = Comment
        fields = [
            "content",
            "name",
        ]
