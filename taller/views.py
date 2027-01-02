"""Autenticación del taller mediante sesiones de Django."""
from django.contrib.auth import authenticate, login, logout
from django.core.cache import cache
from django.shortcuts import render, redirect
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods, require_POST

@never_cache
@ensure_csrf_cookie
@require_http_methods(['GET', 'POST'])
def entrada(request):
    if request.user.is_authenticated:
        return redirect('inicio')
    error, correo = '', ''
    if request.method == 'POST':
        correo = request.POST.get('correo', '').strip().lower()[:255]
        clave = request.POST.get('clave', '')
        llave = 'login:' + request.META.get('REMOTE_ADDR', '')
        intentos = cache.get(llave, 0)
        if intentos >= 15:
            error = 'Demasiados intentos; espera unos minutos.'
        else:
            usuario = authenticate(request, username=correo, password=clave)
            if usuario:
                cache.delete(llave)
                login(request, usuario)
                return redirect('inicio')
            cache.set(llave, intentos + 1, timeout=300)
            error = 'El correo o la contraseña no son correctos.'
    return render(request, 'taller/entrada.html', {'error': error, 'correo': correo})

@never_cache
@ensure_csrf_cookie
@require_http_methods(['GET'])
def inicio(request):
    if not request.user.is_authenticated:
        return redirect('entrada')
    return render(request, 'taller/inicio.html', {'estado': estado_panel(request.user)})

@require_POST
def salir(request):
    logout(request)
    return redirect('entrada')

def estado_panel(usuario):
    # No se crean tablas de otros integrantes. Se integrarán a través de este estado.
    return {'sesion': {'usuario_id': usuario.pk, 'nombre': usuario.get_full_name() or usuario.username,
                       'cargo': 'Administrador' if usuario.is_staff else 'Personal del taller'},
            'modulos': ['inicio'], 'sesionescaja': [], 'movimientoscaja': [],
            'ordenes_disponibles': False}
