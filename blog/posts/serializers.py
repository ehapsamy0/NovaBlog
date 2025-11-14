# posts/serializers.py
from django.conf import settings
from rest_framework import serializers
from .models import Post, Category, Tag
from comments.serializers import CommentReadSerializer  # we'll define this below


def resolve_cover_image_url(obj, request):
    if obj.cover_image:
        url = obj.cover_image.url
        if request is not None:
            return request.build_absolute_uri(url)
        return url
    return settings.DEFAULT_COVER_IMAGE_URL


class CategoryReadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class TagReadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "name", "slug"]


# ---------- POST READ SERIALIZERS ----------

class PostListReadSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.username", read_only=True)
    category = CategoryReadSerializer(read_only=True)
    tags = TagReadSerializer(read_only=True, many=True)
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id",
            "title",
            "slug",
            "author_name",
            "category",
            "tags",
            "status",
            "cover_image",
            "created_at",
            "published_at",
        ]

    def get_cover_image(self, obj):
        request = self.context.get("request")
        return resolve_cover_image_url(obj, request)


class PostDetailReadSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.username", read_only=True)
    category = CategoryReadSerializer(read_only=True)
    tags = TagReadSerializer(read_only=True, many=True)
    # nested comments (already optimized with prefetch in view)
    comments = CommentReadSerializer(many=True, read_only=True)
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id",
            "title",
            "slug",
            "author_name",
            "content",
            "category",
            "tags",
            "status",
            "cover_image",
            "created_at",
            "updated_at",
            "published_at",
            "comments",
        ]

    def get_cover_image(self, obj):
        request = self.context.get("request")
        return resolve_cover_image_url(obj, request)


# ---------- POST WRITE SERIALIZER ----------

class PostWriteSerializer(serializers.ModelSerializer):
    """
    Write-only (create/update) serializer.
    We accept IDs for category/tags instead of nested objects.
    author is taken from request.user in the view.
    """

    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source="category",
        write_only=True,
        required=False,
        allow_null=True,
    )
    tag_ids = serializers.PrimaryKeyRelatedField(
        queryset=Tag.objects.all(),
        source="tags",
        many=True,
        write_only=True,
        required=False,
    )

    class Meta:
        model = Post
        fields = [
            "title",
            "content",
            "status",
            "category_id",
            "tag_ids",
            "cover_image",
        ]
