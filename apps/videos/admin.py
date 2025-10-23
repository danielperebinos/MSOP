from django.contrib import admin

from apps.videos.models import Video
from unfold.admin import ModelAdmin


@admin.register(Video)
class VideoAdmin(ModelAdmin):
    pass
