# posts/views.py
from rest_framework import generics, permissions
from .models import Post, Category, Tag
from .serializers import (
    PostListReadSerializer,
    PostDetailReadSerializer,
    PostWriteSerializer,
    CategoryReadSerializer,
    TagReadSerializer,
)
from django.db.models import Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters

from . import services as post_services


class IsAuthorOrReadOnly(permissions.BasePermission):
    """
    Read for everyone, write only for author or staff.
    """

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.author == request.user or request.user.is_staff


class PostListCreateAPIView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = {
        "status": ["exact"],
        "category__slug": ["exact"],
        "tags__slug": ["exact"],
        "author__id": ["exact"],
    }
    search_fields = ["title", "content"]
    ordering_fields = ["created_at", "published_at"]
    ordering = ["-published_at", "-created_at"]

    def get_queryset(self):
        return Post.objects.all()

    def get_serializer_class(self):
        if self.request.method == "GET":
            return PostListReadSerializer
        return PostWriteSerializer

    def perform_create(self, serializer):
        print("Performing create with validated data:", serializer.validated_data)
        post = post_services.create_post(
            author=self.request.user,
            validated_data=serializer.validated_data,
        )
        serializer.instance = post


class PostRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    lookup_field = "slug"
    permission_classes = [IsAuthorOrReadOnly]

    def get_queryset(self):
        return Post.objects.all()
        

    def get_serializer_class(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return PostDetailReadSerializer
        return PostWriteSerializer

    def perform_update(self, serializer):
        post = post_services.update_post(
            instance=self.get_object(),
            author=self.request.user,
            validated_data=serializer.validated_data,
        )
        serializer.instance = post


class CategoryListAPIView(generics.ListAPIView):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategoryReadSerializer
    permission_classes = [permissions.AllowAny]


class TagListAPIView(generics.ListAPIView):
    queryset = Tag.objects.all().order_by("name")
    serializer_class = TagReadSerializer
    permission_classes = [permissions.AllowAny]
