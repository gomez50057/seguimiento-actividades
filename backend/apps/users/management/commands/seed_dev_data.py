from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.activities.models import Activity
from apps.projects.models import Project
from apps.users.models import UserRole


class Command(BaseCommand):
    help = "Crea usuarios y datos de ejemplo para desarrollo local."

    def handle(self, *args, **options):
        User = get_user_model()
        users = [
            ("admin", "admin123", UserRole.ADMIN, "EMP-0001", "Administracion", "Administrador"),
            ("encargado", "encargado123", UserRole.ENCARGADO, "EMP-0002", "Planeacion", "Encargado"),
            ("empleado", "empleado123", UserRole.EMPLEADO, "EMP-0003", "Planeacion", "Analista"),
            ("supervisor", "supervisor123", UserRole.SUPERVISOR, "EMP-0004", "Direccion", "Supervisor"),
        ]

        created_users = {}
        for username, password, role, employee_number, area, position in users:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": f"{username}@example.local",
                    "first_name": username.capitalize(),
                    "is_staff": role == UserRole.ADMIN,
                    "is_superuser": role == UserRole.ADMIN,
                },
            )
            if created:
                user.set_password(password)
                user.save()
            profile = user.profile
            profile.role = role
            profile.employee_number = employee_number
            profile.area = area
            profile.position = position
            profile.is_active_profile = True
            profile.save()
            created_users[username] = user

        project, _ = Project.objects.get_or_create(
            name="PETA",
            defaults={
                "description": "Proyecto base para seguimiento institucional.",
                "created_by": created_users["admin"],
            },
        )

        Activity.objects.get_or_create(
            title="Desarrollar estructura base del PETA",
            defaults={
                "description": "Definir estructura inicial antes de cargar contenido.",
                "project": project,
                "assigned_to": created_users["empleado"],
                "created_by": created_users["encargado"],
                "start_date": "2026-11-05",
                "due_date": "2026-11-10",
                "priority": Activity.Priority.HIGH,
                "status": Activity.Status.PENDING,
                "general_observations": "Revisar estructura antes de cargar contenido.",
            },
        )

        self.stdout.write(self.style.SUCCESS("Datos de desarrollo listos."))
