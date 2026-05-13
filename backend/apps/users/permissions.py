from rest_framework.permissions import BasePermission, SAFE_METHODS

from apps.users.models import UserRole


def get_user_role(user):
    if not user or not user.is_authenticated:
        return None
    return getattr(getattr(user, "profile", None), "role", None)


def has_any_role(user, roles):
    return get_user_role(user) in roles


def is_admin(user):
    return has_any_role(user, [UserRole.ADMIN])


def is_encargado(user):
    return has_any_role(user, [UserRole.ENCARGADO])


def is_supervisor(user):
    return has_any_role(user, [UserRole.SUPERVISOR])


def is_empleado(user):
    return has_any_role(user, [UserRole.EMPLEADO])


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return is_admin(request.user)


class IsAdminOrReadForStaffRoles(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return has_any_role(
                request.user,
                [UserRole.ADMIN, UserRole.ENCARGADO, UserRole.SUPERVISOR],
            )
        return is_admin(request.user)

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return obj == request.user or has_any_role(
                request.user,
                [UserRole.ADMIN, UserRole.ENCARGADO, UserRole.SUPERVISOR],
            )
        return is_admin(request.user)
