from django.contrib import admin

from apps.activities.models import (
    Activity,
    ActivityComment,
    ActivityExtension,
    BossObservation,
)


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ["title", "assigned_to", "project", "status", "priority", "due_date"]
    list_filter = ["status", "priority", "project"]
    search_fields = ["title", "description", "general_observations"]


@admin.register(ActivityComment)
class ActivityCommentAdmin(admin.ModelAdmin):
    list_display = ["activity", "created_by", "created_at", "is_deleted"]
    list_filter = ["is_deleted", "created_at"]


@admin.register(BossObservation)
class BossObservationAdmin(admin.ModelAdmin):
    list_display = ["activity", "created_by", "created_at", "is_deleted"]
    list_filter = ["is_deleted", "created_at"]


@admin.register(ActivityExtension)
class ActivityExtensionAdmin(admin.ModelAdmin):
    list_display = ["activity", "previous_due_date", "new_due_date", "created_by", "created_at"]
