from django.db import migrations
from django.utils import timezone


def seed_more_comments(apps, schema_editor):
    Comment = apps.get_model("comments", "Comment")
    Post = apps.get_model("posts", "Post")

    posts = Post.objects.filter(slug__startswith="insight-").order_by("id")
    base_time = timezone.now()

    for index, post in enumerate(posts):
        for offset in range(2):
            content = f"Reader note {offset + 1} on {post.title}"
            if Comment.objects.filter(post=post, content=content).exists():
                continue
            comment = Comment.objects.create(
                post=post,
                user=None,
                name=f"Guest {offset + 1}",
                content=content,
            )
            created_at = base_time - timezone.timedelta(days=index + offset + 1)
            Comment.objects.filter(pk=comment.pk).update(created_at=created_at)


def remove_more_comments(apps, schema_editor):
    Comment = apps.get_model("comments", "Comment")
    Comment.objects.filter(content__startswith="Reader note").delete()


class Migration(migrations.Migration):

    dependencies = [
        ("comments", "0002_seed_initial_comments"),
        ("posts", "0003_seed_more_content"),
    ]

    operations = [
        migrations.RunPython(seed_more_comments, remove_more_comments),
    ]
