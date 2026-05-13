from rest_framework.routers import DefaultRouter

from apps.audit.views import ActivityChangeLogViewSet


router = DefaultRouter()
router.register("activity-history", ActivityChangeLogViewSet, basename="activity-history")

urlpatterns = router.urls
