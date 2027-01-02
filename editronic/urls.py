from django.contrib import admin
from django.urls import path
from taller import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.entrada, name='entrada'),
    path('index.html', views.entrada),
    path('html/inicio.html', views.inicio, name='inicio'),
    path('html/caja.html', views.caja, name='caja'),
    path('html/gestion/clientes.html', views.gestion, {'pagina': 'clientes'}, name='clientes'),
    path('html/gestion/equipos.html', views.gestion, {'pagina': 'equipos'}, name='equipos'),
    path('html/gestion/ventas.html', views.gestion, {'pagina': 'ventas'}, name='ventas'),
    path('api/operar/', views.operar, name='operar'),
    path('salir/', views.salir, name='salir'),
]
