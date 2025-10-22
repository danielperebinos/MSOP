from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.users.models import User
from apps.users.tasks import send_confirmation_email


@receiver(post_save, sender=User)
def on_user_create(sender, instance, created, **kwargs):
    if created:
        send_confirmation_email.delay(instance.pk)
