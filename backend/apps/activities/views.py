from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.activities.models import (
    Activity,
    ActivityComment,
    ActivityExtension,
    BossObservation,
)
from apps.activities.permissions import (
    ActivityAccessPermission,
    BossObservationPermission,
    can_comment_activity,
    can_create_boss_observation,
    can_extend_activity,
    can_view_activity,
)
from apps.activities.serializers import (
    ActivityCommentSerializer,
    ActivityDetailSerializer,
    ActivityExtensionSerializer,
    ActivitySerializer,
    BossObservationSerializer,
)
from apps.activities.services import register_activity_extension
from apps.audit.serializers import ActivityChangeLogSerializer
from apps.audit.services import capture_activity_state, log_activity_changes
from apps.users.models import UserRole
from apps.users.permissions import get_user_role, is_admin, is_encargado


COMPLETED_ACTIVITY_MESSAGE = "La actividad ya fue concluida y no puede modificarse."


def ensure_activity_can_change(activity):
    if activity.status == Activity.Status.COMPLETED:
        raise ValidationError({"detail": COMPLETED_ACTIVITY_MESSAGE})


def visible_activities_for(user):
    queryset = Activity.objects.select_related("project", "assigned_to", "created_by")
    role = get_user_role(user)
    if role in [UserRole.ADMIN, UserRole.ENCARGADO]:
        return queryset
    if role == UserRole.SUPERVISOR:
        # MVP: supervisor ve todo. La siguiente etapa debe filtrar por area/equipo.
        return queryset
    if role == UserRole.EMPLEADO:
        return queryset.filter(assigned_to=user)
    return queryset.none()


class ActivityViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, ActivityAccessPermission]
    filterset_fields = ["status", "assigned_to", "project", "priority", "due_date"]
    search_fields = ["title", "description", "general_observations"]
    ordering_fields = ["due_date", "updated_at", "created_at", "priority", "status"]
    ordering = ["-updated_at"]

    def get_queryset(self):
        return visible_activities_for(self.request.user).prefetch_related(
            "comments", "boss_observations", "extensions", "change_logs"
        )

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ActivityDetailSerializer
        return ActivitySerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def perform_update(self, serializer):
        instance = self.get_object()
        ensure_activity_can_change(instance)
        before_state = capture_activity_state(instance)
        updated = serializer.save()
        after_state = capture_activity_state(updated)
        reason = self.request.data.get("reason") or self.request.data.get("change_reason") or ""
        log_activity_changes(updated, before_state, after_state, self.request.user, reason=reason)


class ActivityNestedBaseView(APIView):
    permission_classes = [IsAuthenticated]

    def get_activity(self, activity_id):
        activity = get_object_or_404(
            Activity.objects.select_related("assigned_to", "project"), pk=activity_id
        )
        if not can_view_activity(self.request.user, activity):
            self.permission_denied(self.request, message="No tienes permiso para ver esta actividad.")
        return activity


class ActivityCommentsView(ActivityNestedBaseView):
    def get(self, request, activity_id):
        activity = self.get_activity(activity_id)
        comments = activity.comments.filter(is_deleted=False).select_related("created_by")
        return Response(ActivityCommentSerializer(comments, many=True).data)

    def post(self, request, activity_id):
        activity = self.get_activity(activity_id)
        ensure_activity_can_change(activity)
        if not can_comment_activity(request.user, activity):
            self.permission_denied(request, message="No tienes permiso para comentar esta actividad.")
        serializer = ActivityCommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        comment = serializer.save(activity=activity, created_by=request.user)
        return Response(ActivityCommentSerializer(comment).data, status=status.HTTP_201_CREATED)


class BossObservationsView(ActivityNestedBaseView):
    def get(self, request, activity_id):
        activity = self.get_activity(activity_id)
        observations = activity.boss_observations.filter(is_deleted=False).select_related("created_by")
        return Response(BossObservationSerializer(observations, many=True).data)

    def post(self, request, activity_id):
        activity = self.get_activity(activity_id)
        ensure_activity_can_change(activity)
        if not can_create_boss_observation(request.user, activity):
            self.permission_denied(request, message="No tienes permiso para crear observaciones de jefe.")
        serializer = BossObservationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        observation = serializer.save(activity=activity, created_by=request.user)
        return Response(BossObservationSerializer(observation).data, status=status.HTTP_201_CREATED)


class BossObservationDetailView(APIView):
    permission_classes = [IsAuthenticated, BossObservationPermission]

    def get_object(self, pk):
        observation = get_object_or_404(
            BossObservation.objects.select_related("activity", "created_by"), pk=pk
        )
        self.check_object_permissions(self.request, observation)
        return observation

    def patch(self, request, pk):
        observation = self.get_object(pk)
        ensure_activity_can_change(observation.activity)
        serializer = BossObservationSerializer(observation, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        observation = self.get_object(pk)
        ensure_activity_can_change(observation.activity)
        observation.is_deleted = True
        observation.save(update_fields=["is_deleted", "updated_at"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class ActivityExtensionsView(ActivityNestedBaseView):
    def get(self, request, activity_id):
        activity = self.get_activity(activity_id)
        extensions = activity.extensions.select_related("created_by")
        return Response(ActivityExtensionSerializer(extensions, many=True).data)

    def post(self, request, activity_id):
        activity = self.get_activity(activity_id)
        ensure_activity_can_change(activity)
        if not can_extend_activity(request.user, activity):
            self.permission_denied(request, message="No tienes permiso para aplazar esta actividad.")
        serializer = ActivityExtensionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        extension = register_activity_extension(
            activity,
            new_due_date=serializer.validated_data["new_due_date"],
            reason=serializer.validated_data["reason"],
            user=request.user,
        )
        return Response(ActivityExtensionSerializer(extension).data, status=status.HTTP_201_CREATED)


class ActivityHistoryView(ActivityNestedBaseView):
    def get(self, request, activity_id):
        activity = self.get_activity(activity_id)
        history = activity.change_logs.select_related("changed_by")
        return Response(ActivityChangeLogSerializer(history, many=True).data)


class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.localdate()
        queryset = visible_activities_for(request.user)
        assigned_to = request.query_params.get("assigned_to")
        if assigned_to:
            queryset = queryset.filter(assigned_to_id=assigned_to)
        counts = queryset.aggregate(
            total=Count("id"),
            pending=Count("id", filter=Q(status=Activity.Status.PENDING)),
            in_progress=Count("id", filter=Q(status=Activity.Status.IN_PROGRESS)),
            postponed=Count("id", filter=Q(status=Activity.Status.POSTPONED)),
            completed=Count("id", filter=Q(status=Activity.Status.COMPLETED)),
            cancelled=Count("id", filter=Q(status=Activity.Status.CANCELLED)),
            overdue=Count(
                "id",
                filter=Q(due_date__lt=today)
                & ~Q(status__in=[Activity.Status.COMPLETED, Activity.Status.CANCELLED]),
            ),
            no_due_date=Count("id", filter=Q(due_date__isnull=True)),
        )
        return Response(counts)
