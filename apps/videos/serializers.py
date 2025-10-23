from rest_framework import serializers

from apps.videos.models import Video
from rest_framework.fields import CurrentUserDefault


class ShortVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Video
        fields = ("id", "title", "file", "size", "status", "type")
        read_only_fields = ("id", "file", "size", "status", "type", "title")


class VideoSerializer(serializers.ModelSerializer):
    user = serializers.HiddenField(default=CurrentUserDefault())

    class Meta:
        model = Video
        read_only_fields = ("id", "file", "size", "status", "user", "type")
        fields = "__all__"
        extra_kwargs = {"title": {"required": True, "allow_blank": False}}


class S3ObjectSerializer(serializers.Serializer):
    key = serializers.CharField()
    size = serializers.IntegerField()
    contentType = serializers.CharField(allow_blank=True)  # noqa: N815


class S3BucketSerializer(serializers.Serializer):
    name = serializers.CharField()


class S3EventSerializer(serializers.Serializer):
    bucket = S3BucketSerializer()
    object = S3ObjectSerializer()


class S3RecordSerializer(serializers.Serializer):
    s3 = S3EventSerializer()


class WebhookDataSerializer(serializers.Serializer):
    EventName = serializers.CharField()
    Key = serializers.CharField()
    Records = S3RecordSerializer(many=True)


class VideoWebhookSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    upload_url = serializers.CharField()
    webhook_data = WebhookDataSerializer()
