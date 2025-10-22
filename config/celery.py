import os

from celery import Celery
from django.conf import settings

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

app = Celery(
    "config",
    broker=settings.CELERY_BROKER_URL,
)
app.config_from_object("config.settings", namespace="CELERY")

app.conf.result_expires = 300
app.autodiscover_tasks()

app.conf.beat_schedule = {
    "refresh-subscription-credits-daily": {
        "task": "apps.credits.tasks.refresh_subscription_credits",
        "schedule": 86400.0,  # every 24 hours
    },
}
