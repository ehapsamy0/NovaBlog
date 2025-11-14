# dashboard/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions

from . import services as dashboard_services


class DashboardOverviewAPIView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        data = dashboard_services.get_global_overview_stats()
        return Response(data)


class AuthorDashboardOverviewAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        data = dashboard_services.get_author_overview_stats(user=request.user)
        return Response(data)


class PostsPerDayAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        days = int(request.query_params.get("days", 30))
        data = dashboard_services.get_posts_per_day_data(
            user=request.user,
            days=days,
        )
        return Response(data)


class PostsPerCategoryAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        data = dashboard_services.get_posts_per_category_data(
            user=request.user,
        )
        return Response(data)
