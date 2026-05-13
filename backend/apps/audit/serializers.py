from rest_framework import serializers

from apps.audit.models import ActivityChangeLog


class ActivityChangeLogSerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(source="changed_by.username", read_only=True)

    class Meta:
        model = ActivityChangeLog
        fields = [
            "id",
            "activity",
            "field_name",
            "old_value",
            "new_value",
            "changed_by",
            "changed_by_name",
            "changed_at",
            "reason",
        ]
        read_only_fields = fields
