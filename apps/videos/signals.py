from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from apps.videos.constants import VideoStatus
from apps.videos.models import Video


@receiver(post_delete, sender=Video)
def delete_video_file(sender, instance, **kwargs):
    """Deletes file from MinIO storage when corresponding Video object is deleted."""
    if instance.file:
        instance.file.delete(save=True)


@receiver(post_save, sender=Video)
def set_video_status(sender, instance, **kwargs):
    if (
        instance.file
        and instance.file_exists()
        and instance.status not in (VideoStatus.DELETED, VideoStatus.FAILED)
    ):
        if instance.size != instance.file.size:
            instance.size = instance.file.size
            instance.save(update_fields=["size"])
        if not instance.type and hasattr(instance.file.file, "obj"):
            instance.type = instance.file.file.obj.content_type
            instance.save(update_fields=["type"])
        if (
            instance.size > 0
            and instance.type
            and instance.status not in [VideoStatus.UPLOADED, VideoStatus.PROCESSED]
        ):
            instance.status = VideoStatus.UPLOADED
            instance.save(update_fields=["status"])
