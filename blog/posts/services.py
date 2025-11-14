# posts/services.py
from django.db.models import QuerySet
from django.contrib.auth import get_user_model

from .models import Post

User = get_user_model()


def get_post_list_base_queryset(user: User | None) -> QuerySet[Post]:
    """
    Base queryset for listing posts.
    - Optimized with select_related / prefetch_related.
    - Non-staff users only see published posts.
    """
    qs = (
        Post.objects.select_related("author", "category")
        .prefetch_related("tags")
        .all()
    )

    if not user or not user.is_staff:
        qs = qs.filter(status="published")

    return qs


def get_post_detail_base_queryset(user: User | None) -> QuerySet[Post]:
    """
    Base queryset for retrieving a single post with nested comments.
    """
    qs = (
        Post.objects.select_related("author", "category")
        .prefetch_related("tags", "comments__user")
        .all()
    )

    if not user or not user.is_staff:
        qs = qs.filter(status="published")

    return qs


def create_post(*, author: User, validated_data: dict) -> Post:
    """
    Create a post from validated data.
    - Handles category/tags if they are in validated_data via nested writes.
    - Assumes serializer already converted category/tags via .to_internal_value().
    """
    tags = validated_data.pop("tags", [])
    category = validated_data.pop("category", None)
    print("Creating post with data:", validated_data)
    post = Post.objects.create(author=author, category=category, **validated_data)

    if tags:
        post.tags.set(tags)

    return post


def update_post(*, instance: Post, author: User, validated_data: dict) -> Post:
    """
    Update an existing post.
    - Keeps author unchanged or sets explicitly.
    """
    tags = validated_data.pop("tags", None)
    category = validated_data.pop("category", None)

    for field, value in validated_data.items():
        setattr(instance, field, value)

    if category is not None:
        instance.category = category

    # ensure author is correct (if you want to enforce current user)
    instance.author = author

    instance.save()

    if tags is not None:
        instance.tags.set(tags)

    return instance
