from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Roles(models.TextChoices):
        DOCTOR = "DOCTOR", "Doctor"
        RECEPTIONIST = "RECEPTIONIST", "Receptionist"
        LAB_TECH = "LAB_TECH", "Lab Tech"

    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.RECEPTIONIST)
    phone = models.CharField(max_length=30, blank=True)

    def __str__(self) -> str:
        return f"{self.username} ({self.role})"
