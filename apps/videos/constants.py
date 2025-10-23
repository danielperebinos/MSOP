from django.db import models
from django.utils.translation import gettext_lazy as _


class VideoStatus(models.TextChoices):
    PENDING = "pending", _("Pending")
    COMPLETE = "complete", _("Complete")
    FAILED = "failed", _("Failed")
    DELETED = "deleted", _("Deleted")
