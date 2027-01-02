"""Registro y avance del servicio técnico."""
from django.db.models import Max
from django.utils import timezone
from . import models as m
from .clientes import exigir, obtener, texto
from .caja import numero, serializar

def siguiente(modelo):
    return (modelo.objects.aggregate(maximo=Max(modelo._meta.pk.name))['maximo'] or 0) + 1

SIGUIENTES = {
    'recibido': ['en_diagnostico', 'esperando_aprobacion', 'en_reparacion', 'reparado', 'anulada'],
    'en_diagnostico': ['esperando_aprobacion', 'en_reparacion', 'reparado', 'anulada'],
    'esperando_aprobacion': ['no_aprobado', 'en_reparacion', 'reparado', 'anulada'],
    'en_reparacion': ['reparado', 'anulada'],
    'no_aprobado': ['entregado', 'abandonado'], 'reparado': ['entregado', 'abandonado'],
}

PENDIENTES = set(SIGUIENTES)

def estado_actual(orden):
    h = m.HistorialEstadoOrden.objects.filter(orden_reparacion=orden).select_related('estado_orden').order_by('-fecha_hora', '-pk').first()
    return h.estado_orden.codigo if h else 'recibido'

def aprobada(orden):
    return not m.HistorialEstadoOrden.objects.filter(orden_reparacion=orden, estado_orden__codigo='no_aprobado').exists()

def registrar_estado(orden, codigo, u):
    m.HistorialEstadoOrden.objects.create(orden_reparacion=orden, estado_orden=m.EstadoOrden.objects.get(codigo=codigo),
                                         fecha_hora=timezone.now(), usuario=u)

def ingresar_equipo(d, u):
    cliente = obtener(m.Cliente, d.get('cliente_id'), activo=True)
    dano = texto(d.get('dano_reportado'), 'Daño reportado', True, 4000)
    equipo_id = d.get('equipo_id')
    if equipo_id:
        equipo = obtener(m.Equipo, equipo_id, cliente=cliente, activo=True)
        exigir(not any(estado_actual(o) in PENDIENTES for o in m.OrdenReparacion.objects.filter(equipo=equipo)),
               'El equipo todavía tiene una orden abierta.')
    else:
        tipo = obtener(m.TipoEquipo, d.get('tipo_equipo_id'), activo=True)
        marca = obtener(m.Marca, d['marca_id'], activo=True) if d.get('marca_id') else None
        equipo = m.Equipo.objects.create(cliente=cliente, tipo_equipo=tipo, marca=marca,
                     modelo=texto(d.get('modelo'), 'Modelo'), serie=texto(d.get('serie'), 'Serie'),
                     fecha_creacion=timezone.now())
    orden = m.OrdenReparacion.objects.create(numero=f'OR-{siguiente(m.OrdenReparacion):06d}',
            equipo=equipo, cliente=cliente, dano_reportado=dano,
            accesorios=texto(d.get('accesorios'), 'Accesorios', limite=2000),
            observaciones=texto(d.get('observaciones'), 'Observaciones', limite=4000),
            fecha_ingreso=timezone.now(), dias_garantia=equipo.tipo_equipo.dias_garantia, usuario=u)
    registrar_estado(orden, 'recibido', u)
    return {'numero': orden.numero}

def avance_orden(d, u):
    orden = obtener(m.OrdenReparacion, d.get('orden_reparacion_id'))
    anterior = estado_actual(orden)
    codigo = d.get('codigo')
    exigir(not d.get('cobrar'), 'El módulo de ventas todavía no está integrado.')
    exigir(anterior in SIGUIENTES, 'La orden ya está cerrada.')
    exigir(codigo == anterior or codigo in SIGUIENTES[anterior], 'Cambio de estado no permitido.')
    costo = d.get('costo_estimado')
    orden.costo_estimado = numero(costo, 'Costo') if costo is not None else None
    orden.diagnostico = texto(d.get('diagnostico'), 'Diagnóstico', limite=4000)
    if codigo == 'no_aprobado':
        orden.dias_garantia = 0
    orden.save()
    if codigo != anterior:
        registrar_estado(orden, codigo, u)
    return {'numero': orden.numero}

def estado_equipos():
    return {nombre: [serializar(fila) for fila in modelo.objects.order_by(modelo._meta.pk.name).values()]
            for nombre, modelo in [('estadosorden',m.EstadoOrden), ('marcas',m.Marca), ('tiposequipo',m.TipoEquipo),
                                    ('equipos',m.Equipo), ('ordenesreparacion',m.OrdenReparacion),
                                    ('historialestadosorden',m.HistorialEstadoOrden)]}
