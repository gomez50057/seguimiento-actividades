from django.urls import path
from rest_framework.routers import DefaultRouter

from apps.activities.views import (
    ActivityCommentsView,
    ActivityExtensionsView,
    ActivityHistoryView,
    ActivityViewSet,
    BossObservationsView,
)


router = DefaultRouter()
router.register("", ActivityViewSet, basename="activities")

urlpatterns = [
    path("<int:activity_id>/comments/", ActivityCommentsView.as_view(), name="activity_comments"),
    path("<int:activity_id>/boss-observations/", BossObservationsView.as_view(), name="activity_boss_observations"),
    path("<int:activity_id>/extensions/", ActivityExtensionsView.as_view(), name="activity_extensions"),
    path("<int:activity_id>/history/", ActivityHistoryView.as_view(), name="activity_history"),
] + router.urls
