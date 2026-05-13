from django.contrib import admin
from django.urls import include, path
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenRefreshView

from apps.activities.views import BossObservationDetailView, DashboardSummaryView
from apps.users.views import EmailOrUsernameTokenObtainPairView, MeView


class HealthView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response({"status": "ok", "message": "Backend running"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/admin/", admin.site.urls),
    path("api/health/", HealthView.as_view(), name="health"),
    path("api/auth/login/", EmailOrUsernameTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/me/", MeView.as_view(), name="auth_me"),
    path("api/users/", include("apps.users.urls")),
    path("api/projects/", include("apps.projects.urls")),
    path("api/activities/", include("apps.activities.urls")),
    path("api/audit/", include("apps.audit.urls")),
    path("api/boss-observations/<int:pk>/", BossObservationDetailView.as_view(), name="boss_observation_detail"),
    path("api/dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard_summary"),
]
