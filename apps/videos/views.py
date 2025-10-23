import json
from urllib.parse import unquote

import boto3
from botocore.config import Config
from django.conf import settings
from django.core.files.storage import default_storage
from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework import mixins, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from django_filters.rest_framework import DjangoFilterBackend

from apps.videos.constants import VideoStatus
from apps.videos.filterset import VideoFilterset
from apps.videos.models import Video, file_upload_to
from apps.videos.serializers import (
    VideoSerializer,
    WebhookDataSerializer,
)


from apps.videos.tasks import process_video

from apps.credits.models import CreditBalance


class VideoViewSet(
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    mixins.ListModelMixin,
    GenericViewSet,
):
    """
    ViewSet for managing videos:
    - Create presigned upload URLs
    - Handle S3 webhooks for upload/delete
    - Retrieve and delete videos
    """

    queryset = Video.objects.all()
    serializer_class = VideoSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_class = VideoFilterset
    ordering_fields = ["created_at", "id", "title", "size", "type", "status"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    @action(detail=True, methods=["post"], url_path="process")
    def process_video(self, request, pk=None):
        video = self.get_object()
        # Check if user has enough credits
        credit_balance = CreditBalance.objects.get(user=request.user)
        required_credits = int(video.duration / 10)
        if credit_balance.credits < required_credits:
            return Response(
                {"error": "Insufficient credits"},
                status=status.HTTP_402_PAYMENT_REQUIRED,
            )

        process_video.delay(video.id)
        return Response({"status": "processing started"}, status=status.HTTP_200_OK)

    @extend_schema(
        summary="Create presigned upload URL",
        description="Create a presigned URL for uploading a video file to S3/MinIO.",
        request=VideoSerializer,
        responses={status.HTTP_201_CREATED: VideoSerializer},
    )
    @action(detail=False, methods=["post"], url_path="create-signed-url")
    def create_signed_url(self, request):
        """
        Creates a video record in the database and returns:
        - The created video metadata
        - A presigned PUT URL for uploading the file directly to S3/MinIO
        """
        with transaction.atomic():
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)

            # Create a new Video instance for the current user
            video = serializer.save(user=request.user)

            # Set the file path (S3 key) using custom upload function
            video.file.name = file_upload_to(video, video.title)
            video.save(update_fields=["file"])

            # Calculate required credits
            required_credits = int(video.duration / 10) if video.duration else 0

            # Generate a presigned PUT URL for uploading the video
            s3_client = boto3.client(
                "s3",
                endpoint_url=settings.AWS_S3_PUBLIC_ENDPOINT_URL,
                region_name=settings.AWS_S3_REGION_NAME,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                config=Config(signature_version="s3v4"),
            )
            upload_url = s3_client.generate_presigned_url(
                "put_object",
                Params={
                    "Bucket": default_storage.bucket_name,
                    "Key": video.file.name,
                },
                ExpiresIn=3600,  # 1 hour expiration
            )

            # Return video info + upload URL
            response_data = {
                "id": video.id,
                "title": video.title,
                "status": video.status,
                "file": video.file.name,
                "upload_url": upload_url,
                "duration": video.duration,
                "required_credits": required_credits,
            }

            return Response(response_data, status=status.HTTP_201_CREATED)

    @extend_schema(
        summary="Webhook for S3 events",
        description="Handle S3 PUT (upload completed) and DELETE events.",
        request=WebhookDataSerializer,
        responses={
            status.HTTP_200_OK: {"status": "success"},
            status.HTTP_400_BAD_REQUEST: {"error": "Invalid or unsupported event"},
            status.HTTP_404_NOT_FOUND: {"error": "Video not found"},
        },
    )
    @action(
        detail=False,
        methods=["post"],
        url_path="webhook",
        url_name="webhook",
        permission_classes=[AllowAny],
        authentication_classes=(),
        serializer_class=WebhookDataSerializer,
    )
    def webhook(self, request, *args, **kwargs):
        """
        Handles S3 webhook notifications for:
        - ObjectCreated:Put → mark video as uploaded
        - ObjectRemoved:Delete → mark video as deleted
        """
        # Parse request data safely
        data = request.data
        if isinstance(data, str):
            try:
                data = json.loads(data)
            except json.JSONDecodeError:
                return Response(
                    {"error": "Invalid JSON payload"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        event_name = data.get("EventName")
        if event_name not in ["s3:ObjectCreated:Put", "s3:ObjectRemoved:Delete"]:
            return Response(
                {"error": f"Unsupported event type: {event_name}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Process each S3 record
        for record in data.get("Records", []):
            object_key = unquote(record["s3"]["object"]["key"])
            video = Video.objects.filter(file=object_key).first()

            if not video:
                return Response(
                    {"error": f"Video not found for key {object_key}"},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if event_name == "s3:ObjectCreated:Put":
                # Fetch object metadata (content type, size)
                metadata = default_storage.connection.meta.client.head_object(
                    Bucket=default_storage.bucket_name, Key=object_key
                )
                video.status = VideoStatus.UPLOADED
                video.type = metadata.get("ContentType")
                video.size = metadata.get("ContentLength")

                video.save(update_fields=["status", "type", "size"])

            elif event_name == "s3:ObjectRemoved:Delete":
                # Mark video as deleted
                video.status = VideoStatus.DELETED
                video.size = 0
                video.type = None
                video.save(update_fields=["status", "size", "type"])

        return Response({"status": "success"}, status=status.HTTP_200_OK)
