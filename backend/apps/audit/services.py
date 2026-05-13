from apps.audit.models import ActivityChangeLog


TRACKED_ACTIVITY_FIELDS = [
    "title",
    "description",
    "assigned_to",
    "project",
    "start_date",
    "due_date",
    "status",
    "priority",
    "general_observations",
]


def normalize_value(value):
    if value is None:
        return ""
    if hasattr(value, "isoformat"):
        return value.isoformat()
    return str(value)


def capture_activity_state(activity):
    return {
        "title": activity.title,
        "description": activity.description,
        "assigned_to": activity.assigned_to_id,
        "project": activity.project_id,
        "start_date": activity.start_date,
        "due_date": activity.due_date,
        "status": activity.status,
        "priority": activity.priority,
        "general_observations": activity.general_observations,
    }


def create_activity_change(activity, field_name, old_value, new_value, changed_by, reason=""):
    old_normalized = normalize_value(old_value)
    new_normalized = normalize_value(new_value)
    if old_normalized == new_normalized:
        return None

    return ActivityChangeLog.objects.create(
        activity=activity,
        field_name=field_name,
        old_value=old_normalized,
        new_value=new_normalized,
        changed_by=changed_by if getattr(changed_by, "is_authenticated", False) else None,
        reason=reason or "",
    )


def log_activity_changes(activity, before_state, after_state, changed_by, reason=""):
    changes = []
    for field_name in TRACKED_ACTIVITY_FIELDS:
        change = create_activity_change(
            activity=activity,
            field_name=field_name,
            old_value=before_state.get(field_name),
            new_value=after_state.get(field_name),
            changed_by=changed_by,
            reason=reason,
        )
        if change:
            changes.append(change)
    return changes
