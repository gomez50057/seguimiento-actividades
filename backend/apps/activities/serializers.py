from rest_framework import serializers

from apps.activities.models import (
    Activity,
    ActivityComment,
    ActivityExtension,
    BossObservation,
)
from apps.audit.serializers import ActivityChangeLogSerializer


class ActivityCommentSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = ActivityComment
        fields = [
            "id",
            "activity",
            "comment",
            "created_by",
            "created_by_name",
            "created_at",
            "updated_at",
            "is_deleted",
        ]
        read_only_fields = [
            "id",
            "activity",
            "created_by",
            "created_by_name",
            "created_at",
            "updated_at",
            "is_deleted",
        ]


class BossObservationSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = BossObservation
        fields = [
            "id",
            "activity",
            "observation",
            "created_by",
            "created_by_name",
            "created_at",
            "updated_at",
            "is_deleted",
        ]
        read_only_fields = [
            "id",
            "activity",
            "created_by",
            "created_by_name",
            "created_at",
            "updated_at",
            "is_deleted",
        ]


class ActivityExtensionSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = ActivityExtension
        fields = [
            "id",
            "activity",
            "previous_due_date",
            "new_due_date",
            "reason",
            "created_by",
            "created_by_name",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "activity",
            "previous_due_date",
            "created_by",
            "created_by_name",
            "created_at",
        ]


class ActivitySerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.CharField(source="assigned_to.username", read_only=True)
    project_name = serializers.CharField(source="project.name", read_only=True)
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = Activity
        fields = [
            "id",
            "title",
            "description",
            "project",
            "project_name",
            "assigned_to",
            "assigned_to_name",
            "created_by",
            "created_by_name",
            "start_date",
            "due_date",
            "status",
            "priority",
            "general_observations",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_by", "created_by_name", "created_at", "updated_at"]

    def validate(self, attrs):
        title = attrs.get("title", getattr(self.instance, "title", ""))
        assigned_to = attrs.get("assigned_to", getattr(self.instance, "assigned_to", None))
        if not title:
            raise serializers.ValidationError({"title": "El titulo de la actividad es obligatorio."})
        if not assigned_to:
            raise serializers.ValidationError({"assigned_to": "El responsable es obligatorio."})
        return attrs

    def create(self, validated_data):
        if not validated_data.get("due_date") and "status" not in validated_data:
            validated_data["status"] = Activity.Status.NO_DUE_DATE
        return super().create(validated_data)


class ActivityDetailSerializer(ActivitySerializer):
    comments = serializers.SerializerMethodField()
    boss_observations = serializers.SerializerMethodField()
    extensions = ActivityExtensionSerializer(many=True, read_only=True)
    history = serializers.SerializerMethodField()

    class Meta(ActivitySerializer.Meta):
        fields = ActivitySerializer.Meta.fields + [
            "comments",
            "boss_observations",
            "extensions",
            "history",
        ]

    def get_comments(self, obj):
        comments = obj.comments.filter(is_deleted=False)
        return ActivityCommentSerializer(comments, many=True).data

    def get_boss_observations(self, obj):
        observations = obj.boss_observations.filter(is_deleted=False)
        return BossObservationSerializer(observations, many=True).data

    def get_history(self, obj):
        return ActivityChangeLogSerializer(obj.change_logs.all(), many=True).data
