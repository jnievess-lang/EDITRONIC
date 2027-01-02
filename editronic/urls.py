"""Rutas generales del proyecto EDITRONIC."""
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("taller.urls")),
]
