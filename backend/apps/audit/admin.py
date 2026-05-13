from django.contrib import admin

from apps.audit.models import ActivityChangeLog


@admin.register(ActivityChangeLog)
class ActivityChangeLogAdmin(admin.ModelAdmin):
    list_display = ["activity", "field_name", "changed_by", "changed_at"]
    list_filter = ["field_name", "changed_at"]
    search_fields = ["activity__title", "field_name", "old_value", "new_value"]
