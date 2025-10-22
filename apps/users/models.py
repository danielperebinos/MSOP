from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    email = models.EmailField(
        verbose_name="email address", blank=True, null=True, unique=True
    )
    email_verified = models.BooleanField(default=False)

    def __str__(self):
        return self.username
