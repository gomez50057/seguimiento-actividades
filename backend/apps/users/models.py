from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver


class UserRole(models.TextChoices):
    ADMIN = "ADMIN", "Admin"
    ENCARGADO = "ENCARGADO", "Encargado"
    EMPLEADO = "EMPLEADO", "Empleado"
    SUPERVISOR = "SUPERVISOR", "Supervisor"


class UserProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile"
    )
    role = models.CharField(
        max_length=20, choices=UserRole.choices, default=UserRole.EMPLEADO
    )
    employee_number = models.CharField(
        "numero de empleado", max_length=50, unique=True, null=True, blank=True
    )
    area = models.CharField(max_length=120, blank=True)
    position = models.CharField(max_length=120, blank=True)
    is_active_profile = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["user__username"]

    def __str__(self):
        return f"{self.user.username} - {self.role}"


@receiver(post_save, sender=get_user_model())
def ensure_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)
    elif hasattr(instance, "profile"):
        instance.profile.save(update_fields=["updated_at"])
