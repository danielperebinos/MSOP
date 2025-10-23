import django_filters
from .models import Video


class VideoFilterset(django_filters.FilterSet):
    class Meta:
        model = Video
        fields = {
            "status": ["exact"],
        }
