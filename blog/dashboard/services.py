# dashboard/services.py
from datetime import timedelta
from typing import Dict, Any, List

from django.utils.timezone import now
from django.db.models import Count
from django.db.models.functions import TruncDate
from django.contrib.auth import get_user_model

from posts.models import Post, Category
from comments.models import Comment

User = get_user_model()


def get_global_overview_stats() -> Dict[str, int]:
    total_posts = Post.objects.count()
    total_published_posts = Post.objects.filter(status="published").count()
    total_draft_posts = Post.objects.filter(status="draft").count()
    total_comments = Comment.objects.count()

    since_7_days = now() - timedelta(days=7)
    posts_last_7_days = Post.objects.filter(created_at__gte=since_7_days).count()
    comments_last_7_days = Comment.objects.filter(
        created_at__gte=since_7_days
    ).count()

    return {
        "total_posts": total_posts,
        "total_published_posts": total_published_posts,
        "total_draft_posts": total_draft_posts,
        "total_comments": total_comments,
        "posts_last_7_days": posts_last_7_days,
        "comments_last_7_days": comments_last_7_days,
    }


def get_author_overview_stats(user: User) -> Dict[str, int]:
    posts_qs = Post.objects.all()
    total_posts = posts_qs.count()
    total_published_posts = posts_qs.filter(status="published").count()
    total_draft_posts = posts_qs.filter(status="draft").count()

    comments_qs = Comment.objects.all()
    total_comments = comments_qs.count()

    since_7_days = now() - timedelta(days=7)
    posts_last_7_days = posts_qs.filter(created_at__gte=since_7_days).count()
    comments_last_7_days = comments_qs.filter(
        created_at__gte=since_7_days
    ).count()

    return {
        "total_posts": total_posts,
        "total_published_posts": total_published_posts,
        "total_draft_posts": total_draft_posts,
        "total_comments": total_comments,
        "posts_last_7_days": posts_last_7_days,
        "comments_last_7_days": comments_last_7_days,
    }


def get_posts_per_day_data(*, user: User, days: int = 30) -> Dict[str, List]:
    since_date = now() - timedelta(days=days)

    qs = Post.objects.filter(created_at__gte=since_date)

    if not user.is_staff:
        qs = qs.filter(author=user)

    qs = (
        qs.annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(count=Count("id"))
        .order_by("day")
    )

    labels = [item["day"].isoformat() for item in qs]
    values = [item["count"] for item in qs]

    return {
        "labels": labels,
        "values": values,
    }


def get_posts_per_category_data(*, user: User) -> Dict[str, List]:
    qs = Post.objects.all()

    if not user.is_staff:
        qs = qs.filter(author=user)

    qs = (
        qs.values("category__name")
        .annotate(count=Count("id"))
        .order_by("-count")
    )

    labels: List[str] = []
    values: List[int] = []

    for item in qs:
        label = item["category__name"] or "Uncategorized"
        labels.append(label)
        values.append(item["count"])

    return {
        "labels": labels,
        "values": values,
    }
