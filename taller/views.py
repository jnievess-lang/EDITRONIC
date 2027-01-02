"""Autenticación del taller mediante sesiones de Django."""
import json
from django.db import transaction, IntegrityError, OperationalError
from django.db.models import F
from django.http import JsonResponse
from django.core.exceptions import ObjectDoesNotExist
from .caja import estado_caja, OPERACIONES as OPERACIONES_CAJA, Regla
from .clientes import crear_cliente, estado_clientes

from .equipos import ingresar_equipo, estado_equipos
from .ventas import venta, avance_orden, estado_ventas
from .facturas import abonar, anular
OPERACIONES = {**OPERACIONES_CAJA, "cliente": crear_cliente, "ingreso_equipo": ingresar_equipo, "avance_orden": avance_orden, "venta": venta, "abono": abonar, "anulacion": anular}
from .models import Revision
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
    # Estado de los siete módulos integrados.
    return {'sesion': {'usuario_id': usuario.pk, 'nombre': usuario.get_full_name() or usuario.username,
                       'cargo': 'Administrador' if usuario.is_staff else 'Personal del taller'},
            'modulos': ['inicio', 'caja', 'clientes', 'equipos', 'ventas', 'facturas'], **estado_caja(), **estado_clientes(), **estado_equipos(), **estado_ventas(),
            'ordenes_disponibles': True}


@never_cache
@ensure_csrf_cookie
@require_http_methods(['GET'])
def caja(request):
    if not request.user.is_authenticated:
        return redirect('entrada')
    return render(request, 'taller/caja.html', {'estado': estado_panel(request.user)})

@never_cache
@require_POST
def operar(request):
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Inicia sesión nuevamente.'}, status=401)
    try:
        if len(request.body) > 100_000:
            raise Regla('Solicitud demasiado grande.')
        cuerpo = json.loads(request.body)
        if not isinstance(cuerpo, dict):
            raise Regla('Solicitud inválida.')
        accion, datos, revision = cuerpo.get('accion'), cuerpo.get('datos'), cuerpo.get('revision')
        if not isinstance(accion, str) or accion not in OPERACIONES or not isinstance(datos, dict) or type(revision) is not int:
            raise Regla('Operación no permitida.')
        with transaction.atomic():
            Revision.objects.get_or_create(pk=1)
            if not Revision.objects.filter(pk=1,version=revision).update(version=F('version') + 1):
                return JsonResponse({'error':'Los datos cambiaron. Actualiza la página.'},status=409)
            resultado = OPERACIONES[accion](datos,request.user) or {}
            estado = estado_panel(request.user)
        return JsonResponse({'resultado':resultado,'estado':estado})
    except Regla as e:
        return JsonResponse({'error':str(e)},status=400)
    except (ValueError, TypeError, KeyError, ObjectDoesNotExist):
        return JsonResponse({'error':'Datos inválidos o registro no encontrado.'},status=400)
    except (IntegrityError, OperationalError):
        return JsonResponse({'error':'Conflicto al guardar. Actualiza e intenta nuevamente.'},status=409)


@never_cache
@ensure_csrf_cookie
@require_http_methods(['GET'])
def gestion(request, pagina):
    if not request.user.is_authenticated:
        return redirect('entrada')
    return render(request, 'taller/' + pagina + '.html', {'estado': estado_panel(request.user)})
