from celery import shared_task
from django.db import transaction
from .models import Video
from apps.inference.models import InferenceJob
from apps.inference.tasks import run_inference
from apps.credits.models import CreditBalance, CreditTransaction


@shared_task
def process_video(video_id):
    try:
        with transaction.atomic():
            video = Video.objects.select_for_update().get(id=video_id)
            user = video.user

            # TODO: Get video duration from the file
            video_duration_seconds = 60  # Placeholder
            required_credits = int(video_duration_seconds / 10)

            credit_balance, created = CreditBalance.objects.get_or_create(user=user)

            if credit_balance.credits < required_credits:
                video.status = "failed"
                video.save()
                # TODO: Notify user about insufficient credits
                return

            # Atomically decrement credits
            credit_balance.credits -= required_credits
            credit_balance.save()

            # Record credit transaction
            CreditTransaction.objects.create(
                user=user, amount=-required_credits, type="job_usage"
            )

            video.status = "processing"
            video.save()

            # TODO: Implement server-side validation, virus scan (stub), transcoding, thumbnail generation, and duration metadata extraction

            video.status = (
                "processed"  # Change status to processed after video processing
            )
            video.save()

            # Create InferenceJob and initiate inference task
            inference_job = InferenceJob.objects.create(video=video, status="queued")
            run_inference.delay(inference_job.id)

    except Video.DoesNotExist:
        pass
