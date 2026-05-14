from django.contrib import admin

from apps.users.models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "employee_number", "role", "area", "position", "is_active_profile"]
    list_filter = ["role", "is_active_profile"]
    search_fields = ["user__username", "user__email", "employee_number", "area", "position"]
