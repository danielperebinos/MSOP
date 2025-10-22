from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings
from apps.credits.models import CreditBalance, SubscriptionPlan, UserSubscription
from datetime import datetime, timedelta
from apps.users.tasks import send_confirmation_email

User = settings.AUTH_USER_MODEL


@receiver(post_save, sender=User)
def create_user_subscription(sender, instance, created, **kwargs):
    if created:
        send_confirmation_email.delay(instance.pk)
        send_confirmation_email.delay(instance.id)
