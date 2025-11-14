from .views import (
    DashboardOverviewAPIView,
    AuthorDashboardOverviewAPIView,
    PostsPerDayAPIView,
    PostsPerCategoryAPIView,
)
from django.urls import path


urlpatterns = [
    path("overview/", DashboardOverviewAPIView.as_view(), name="dashboard-overview"),
    path("author-overview/", AuthorDashboardOverviewAPIView.as_view(), name="author-dashboard-overview"),
    path("posts-per-day/", PostsPerDayAPIView.as_view(), name="posts-per-day"),
    path("posts-per-category/", PostsPerCategoryAPIView.as_view(), name="posts-per-category"),
]   