from django.contrib import admin
from django.urls import path
from taller import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.entrada, name='entrada'),
    path('index.html', views.entrada),
    path('html/inicio.html', views.inicio, name='inicio'),
    path('html/caja.html', views.caja, name='caja'),
    path('api/operar/', views.operar, name='operar'),
    path('salir/', views.salir, name='salir'),
]
