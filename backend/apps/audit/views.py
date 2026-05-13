from rest_framework import viewsets

from apps.audit.models import ActivityChangeLog
from apps.audit.serializers import ActivityChangeLogSerializer
from apps.users.permissions import is_admin, is_encargado


class ActivityChangeLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ActivityChangeLogSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = ActivityChangeLog.objects.select_related("activity", "changed_by")
        if is_admin(user) or is_encargado(user):
            return queryset
        return queryset.filter(activity__assigned_to=user)
