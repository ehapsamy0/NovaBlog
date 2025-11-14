import base64

from django.conf import settings
from django.core.files.base import ContentFile
from django.db import migrations
from django.utils import timezone

IMAGE_PLACEHOLDER = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAF/"
    "gL+1XfhJwAAAABJRU5ErkJggg=="
)


def seed_additional_posts(apps, schema_editor):
    app_label, model_name = settings.AUTH_USER_MODEL.split(".")
    User = apps.get_model(app_label, model_name)
    Category = apps.get_model("posts", "Category")
    Tag = apps.get_model("posts", "Tag")
    Post = apps.get_model("posts", "Post")

    author = User.objects.filter(username="author").first() or User.objects.first()
    if not author:
        return

    post_covers_dir = settings.MEDIA_ROOT / "post_covers"
    post_covers_dir.mkdir(parents=True, exist_ok=True)

    category_specs = [
        ("ai", "Artificial Intelligence"),
        ("cloud", "Cloud"),
        ("devops", "DevOps"),
        ("js", "JavaScript"),
        ("ml", "Machine Learning"),
        ("security", "Security"),
    ]
    tag_specs = [
        ("tips", "Tips"),
        ("best-practices", "Best Practices"),
        ("case-study", "Case Study"),
        ("performance", "Performance"),
        ("testing", "Testing"),
        ("productivity", "Productivity"),
    ]

    categories = {}
    for slug, name in category_specs:
        category, _ = Category.objects.get_or_create(slug=slug, defaults={"name": name})
        categories[slug] = category

    tags = {}
    for slug, name in tag_specs:
        tag, _ = Tag.objects.get_or_create(slug=slug, defaults={"name": name})
        tags[slug] = tag

    base_time = timezone.now()

    for index in range(20):
        slug = f"insight-{index + 1}"
        if Post.objects.filter(slug=slug).exists():
            continue

        category_keys = list(categories.keys())
        category = categories[category_keys[index % len(category_keys)]]
        tag_keys = list(tags.keys())
        assigned_tags = [
            tags[tag_keys[(index + offset) % len(tag_keys)]] for offset in range(2)
        ]

        status = "published" if index % 3 != 0 else "draft"
        published_at = (
            None
            if status == "draft"
            else base_time - timezone.timedelta(days=index // 3 + 1)
        )

        created_at = base_time - timezone.timedelta(days=index // 2 + 1)

        post = Post.objects.create(
            author=author,
            title=f"Engineering insight #{index + 1}",
            slug=slug,
            content=f"In-depth look at topic #{index + 1}.",
            status=status,
            category=category,
            published_at=published_at,
        )
        post.tags.set(assigned_tags)

        if post.status == "published" or post.id % 2 == 0:
            filename = f"{post.slug}.png"
            post.cover_image.save(filename, ContentFile(IMAGE_PLACEHOLDER), save=True)

        Post.objects.filter(pk=post.pk).update(
            created_at=created_at, updated_at=created_at
        )


def remove_additional_posts(apps, schema_editor):
    Post = apps.get_model("posts", "Post")
    Tag = apps.get_model("posts", "Tag")
    Category = apps.get_model("posts", "Category")

    slugs = [f"insight-{index + 1}" for index in range(20)]
    Post.objects.filter(slug__in=slugs).delete()
    Tag.objects.filter(slug__in=[
        "tips",
        "best-practices",
        "case-study",
        "performance",
        "testing",
        "productivity",
    ]).delete()
    Category.objects.filter(slug__in=["ai", "cloud", "devops", "js", "ml", "security"]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("posts", "0002_seed_initial_content"),
    ]

    operations = [
        migrations.RunPython(seed_additional_posts, remove_additional_posts),
    ]
