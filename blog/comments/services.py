# comments/services.py
from django.db.models import QuerySet
from django.contrib.auth import get_user_model

from .models import Comment
from posts.models import Post

User = get_user_model()


def get_comments_for_post(post_id: int) -> QuerySet[Comment]:
    """
    Get approved comments for a given post with optimized relations.
    """
    return Comment.objects.filter(post_id=post_id, is_approved=True).select_related(
        "user",
        "post",
    )


def get_comment_base_queryset() -> QuerySet[Comment]:
    """
    Base queryset for single comment operations.
    """
    return Comment.objects.select_related("user", "post")


def create_comment_for_post(
    *, post_id: int, user: User | None, validated_data: dict
) -> Comment:
    """
    Create a comment for a given post.
    """
    post = Post.objects.get(pk=post_id)
    return Comment.objects.create(
        post=post,
        user=user,
        **validated_data,
    )
