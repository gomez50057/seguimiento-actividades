from django.db import transaction

from apps.activities.models import Activity, ActivityExtension
from apps.audit.services import create_activity_change


@transaction.atomic
def register_activity_extension(activity, *, new_due_date, reason, user):
    previous_due_date = activity.due_date
    previous_status = activity.status

    extension = ActivityExtension.objects.create(
        activity=activity,
        previous_due_date=previous_due_date,
        new_due_date=new_due_date,
        reason=reason,
        created_by=user,
    )

    activity.due_date = new_due_date
    if activity.status not in [Activity.Status.COMPLETED, Activity.Status.CANCELLED]:
        activity.status = Activity.Status.POSTPONED
    activity.save(update_fields=["due_date", "status", "updated_at"])

    create_activity_change(
        activity=activity,
        field_name="due_date",
        old_value=previous_due_date,
        new_value=new_due_date,
        changed_by=user,
        reason=reason,
    )
    create_activity_change(
        activity=activity,
        field_name="status",
        old_value=previous_status,
        new_value=activity.status,
        changed_by=user,
        reason=reason,
    )
    return extension
