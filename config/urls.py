"""
URL configuration for msop project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import HttpResponse
from django.urls import path, include
from drf_spectacular.views import SpectacularSwaggerView, SpectacularAPIView
from rest_framework.permissions import AllowAny


def health(request):
    return HttpResponse(status=200)


urlpatterns = [
    path(
        "",
        SpectacularSwaggerView.as_view(
            url_name="schema", permission_classes=[AllowAny], authentication_classes=[]
        ),
        name="swagger-ui",
    ),
    path(
        "schema/",
        SpectacularAPIView.as_view(
            permission_classes=[AllowAny], authentication_classes=[]
        ),
        name="schema",
    ),
    path("admin/", admin.site.urls),
]

api_urlpatterns = [
    path("health/", health),
    path("users/", include("apps.users.urls")),
    path("videos/", include("apps.videos.urls")),
    path("inference/", include("apps.inference.urls")),
    path("credits/", include("apps.credits.urls")),
]

urlpatterns += [
    path("api/v1/", include(api_urlpatterns)),
] + static("static", document_root=settings.STATIC_ROOT)
