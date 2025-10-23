from django.db import models
from django.utils.translation import gettext_lazy as _


class VideoStatus(models.TextChoices):
    PENDING = "pending", _("Pending")
    UPLOADED = "uploaded", _("Uploaded")
    PROCESSING = "processing", _("Processing")
    PROCESSED = "processed", _("Processed")
    FAILED = "failed", _("Failed")
    DELETED = "deleted", _("Deleted")
