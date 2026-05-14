from rest_framework.permissions import BasePermission, SAFE_METHODS

from apps.activities.models import Activity
from apps.users.models import UserRole
from apps.users.permissions import get_user_role, is_admin, is_encargado, is_supervisor


def can_view_activity(user, activity):
    role = get_user_role(user)
    if role in [UserRole.ADMIN, UserRole.ENCARGADO]:
        return True
    if role == UserRole.SUPERVISOR:
        # MVP: el supervisor ve todas. En producción se puede filtrar por area/equipo.
        return True
    if role == UserRole.EMPLEADO:
        return activity.assigned_to_id == user.id
    return False


def can_edit_activity(user, activity):
    return activity.status != Activity.Status.COMPLETED and (is_admin(user) or is_encargado(user))


def can_extend_activity(user, activity):
    return activity.status != Activity.Status.COMPLETED and (is_admin(user) or is_encargado(user))


def can_comment_activity(user, activity):
    if activity.status == Activity.Status.COMPLETED:
        return False
    if is_admin(user) or is_encargado(user) or is_supervisor(user):
        return True
    return activity.assigned_to_id == user.id


def can_create_boss_observation(user, activity):
    return activity.status != Activity.Status.COMPLETED and (is_admin(user) or is_supervisor(user))


class ActivityAccessPermission(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method == "POST":
            return is_admin(request.user) or is_encargado(request.user)
        return True

    def has_object_permission(self, request, view, obj: Activity):
        if request.method in SAFE_METHODS:
            return can_view_activity(request.user, obj)
        if request.method == "DELETE":
            return obj.status != Activity.Status.COMPLETED and is_admin(request.user)
        return can_edit_activity(request.user, obj)


class BossObservationPermission(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return can_view_activity(request.user, obj.activity)
        if obj.activity.status == Activity.Status.COMPLETED:
            return False
        if is_admin(request.user):
            return True
        return obj.created_by_id == request.user.id and is_supervisor(request.user)
