from rest_framework.permissions import BasePermission


def get_user_role(user) -> str:
    if not user or not user.is_authenticated:
        return "anonymous"
    if user.is_superuser or user.is_staff:
        return "admin"
    profile = getattr(user, "profile", None)
    return profile.role if profile else "customer"


class IsAdminRole(BasePermission):
    message = "Administrator access required."

    def has_permission(self, request, view) -> bool:
        return get_user_role(request.user) == "admin"
