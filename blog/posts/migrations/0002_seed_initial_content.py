import base64

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.files.base import ContentFile
from django.db import migrations
from django.utils import timezone


IMAGE_PLACEHOLDER = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAF/"
    "gL+1XfhJwAAAABJRU5ErkJggg=="
)


def create_initial_users(apps, schema_editor):
    app_label, model_name = settings.AUTH_USER_MODEL.split(".")
    UserModel = apps.get_model(app_label, model_name)

    users = [
        {
            "username": "admin",
            "email": "admin@example.com",
            "first_name": "Admin",
            "last_name": "User",
            "is_staff": True,
            "is_superuser": True,
        },
        {
            "username": "author",
            "email": "author@example.com",
            "first_name": "Ava",
            "last_name": "Writer",
            "is_staff": True,
            "is_superuser": False,
        },
    ]

    for data in users:
        if UserModel.objects.filter(username=data["username"]).exists():
            continue
        user = UserModel.objects.create(
            username=data["username"],
            email=data["email"],
            first_name=data["first_name"],
            last_name=data["last_name"],
            is_staff=data["is_staff"],
            is_superuser=data["is_superuser"],
            is_active=True,
            password=make_password(f"{data['username'].capitalize()}123!"),
        )


def create_blog_content(apps, schema_editor):
    app_label, model_name = settings.AUTH_USER_MODEL.split(".")
    UserModel = apps.get_model(app_label, model_name)
    Category = apps.get_model("posts", "Category")
    Tag = apps.get_model("posts", "Tag")
    Post = apps.get_model("posts", "Post")

    author = UserModel.objects.filter(username="author").first() or UserModel.objects.first()
    if not author:
        return

    post_covers_dir = settings.MEDIA_ROOT / "post_covers"
    post_covers_dir.mkdir(parents=True, exist_ok=True)

    categories_data = [
        {"name": "Django", "slug": "django"},
        {"name": "Python", "slug": "python"},
        {"name": "Tutorials", "slug": "tutorials"},
    ]

    tags_data = [
        {"name": "web", "slug": "web"},
        {"name": "backend", "slug": "backend"},
        {"name": "rest", "slug": "rest"},
    ]

    categories = {}
    for data in categories_data:
        category, _ = Category.objects.get_or_create(
            slug=data["slug"], defaults={"name": data["name"]}
        )
        categories[data["slug"]] = category

    tags = {}
    for data in tags_data:
        tag, _ = Tag.objects.get_or_create(
            slug=data["slug"], defaults={"name": data["name"]}
        )
        tags[data["slug"]] = tag

    posts_data = [
        {
            "title": "Getting started with Django REST",
            "slug": "getting-started-with-django-rest",
            "content": "Learn how to build your first API with Django REST Framework.",
            "status": "published",
            "category": "django",
            "tags": ["web", "backend"],
            "days_ago": 5,
            "with_image": True,
        },
        {
            "title": "Python typing tips",
            "slug": "python-typing-tips",
            "content": "Use modern typing features to write safer Python code.",
            "status": "published",
            "category": "python",
            "tags": ["backend"],
            "days_ago": 2,
            "with_image": False,
        },
        {
            "title": "Deploying Django on Docker",
            "slug": "deploying-django-on-docker",
            "content": "Step-by-step guide to containerize your Django app.",
            "status": "draft",
            "category": "tutorials",
            "tags": ["web", "rest"],
            "days_ago": 0,
            "with_image": True,
        },
    ]

    for data in posts_data:
        if Post.objects.filter(slug=data["slug"]).exists():
            continue

        category = categories.get(data["category"])
        post = Post.objects.create(
            author=author,
            title=data["title"],
            slug=data["slug"],
            content=data["content"],
            status=data["status"],
            category=category,
            published_at=timezone.now() - timezone.timedelta(days=data["days_ago"]),
        )

        post.tags.set([tags[tag_slug] for tag_slug in data["tags"] if tag_slug in tags])

        if data["with_image"]:
            filename = f"{data['slug']}.png"
            post.cover_image.save(filename, ContentFile(IMAGE_PLACEHOLDER), save=True)


def remove_blog_content(apps, schema_editor):
    Post = apps.get_model("posts", "Post")
    Tag = apps.get_model("posts", "Tag")
    Category = apps.get_model("posts", "Category")

    slugs = [
        "getting-started-with-django-rest",
        "python-typing-tips",
        "deploying-django-on-docker",
    ]
    Post.objects.filter(slug__in=slugs).delete()
    Tag.objects.filter(slug__in=["web", "backend", "rest"]).delete()
    Category.objects.filter(slug__in=["django", "python", "tutorials"]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("posts", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(create_initial_users, migrations.RunPython.noop),
        migrations.RunPython(create_blog_content, remove_blog_content),
    ]
