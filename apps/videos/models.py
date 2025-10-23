from uuid import uuid4

from django.core.files.storage import default_storage
from django.db import models
from django.conf import settings

from apps.videos.constants import VideoStatus


def file_upload_to(instance, filename):
    """
    Generates a unique file path for the uploaded file.
    Save files by date and type.
    """
    file_name = filename.split("/")[-1]
    file_extension = file_name.split(".")[-1].lower() if "." in file_name else ""
    return f"videos/{instance.id}/{uuid4()}.{file_extension}"


class Video(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    file = models.FileField(upload_to=file_upload_to, storage=default_storage)
    title = models.CharField(max_length=255, blank=True)
    size = models.BigIntegerField(null=True, blank=True, default=0)
    type = models.CharField(max_length=255, blank=True, null=True)
    status = models.CharField(
        max_length=20, choices=VideoStatus.choices, default=VideoStatus.PENDING
    )
    duration = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.title or self.file.name

    def file_exists(self):
        return self.file.storage.exists(self.file.name)
