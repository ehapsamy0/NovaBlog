from django.conf import settings
from django.db import migrations


def create_initial_comments(apps, schema_editor):
    Comment = apps.get_model("comments", "Comment")
    Post = apps.get_model("posts", "Post")
    app_label, model_name = settings.AUTH_USER_MODEL.split(".")
    UserModel = apps.get_model(app_label, model_name)

    posts_by_slug = {
        post.slug: post for post in Post.objects.filter(
            slug__in=[
                "getting-started-with-django-rest",
                "python-typing-tips",
                "deploying-django-on-docker",
            ]
        )
    }

    if not posts_by_slug:
        return

    author = UserModel.objects.filter(username="author").first()
    admin = UserModel.objects.filter(username="admin").first()

    specs = [
        {
            "slug": "getting-started-with-django-rest",
            "user": author,
            "name": "",
            "content": "Great walkthrough! Helped me finish my API in an afternoon.",
        },
        {
            "slug": "getting-started-with-django-rest",
            "user": None,
            "name": "Guest dev",
            "content": "Could you cover authentication next?",
        },
        {
            "slug": "python-typing-tips",
            "user": admin,
            "name": "",
            "content": "Typing updates are my favourite part of Python 3.12.",
        },
    ]

    for spec in specs:
        post = posts_by_slug.get(spec["slug"])
        if not post:
            continue
        if Comment.objects.filter(post=post, content=spec["content"]).exists():
            continue
        Comment.objects.create(
            post=post,
            user=spec["user"],
            name=spec["name"],
            content=spec["content"],
        )


def remove_initial_comments(apps, schema_editor):
    Comment = apps.get_model("comments", "Comment")
    contents = [
        "Great walkthrough! Helped me finish my API in an afternoon.",
        "Could you cover authentication next?",
        "Typing updates are my favourite part of Python 3.12.",
    ]
    Comment.objects.filter(content__in=contents).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("comments", "0001_initial"),
        ("posts", "0002_seed_initial_content"),
    ]

    operations = [
        migrations.RunPython(create_initial_comments, remove_initial_comments),
    ]
