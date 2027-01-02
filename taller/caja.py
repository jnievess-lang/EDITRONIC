"""Operaciones de caja manual y consultas persistentes."""
from django.contrib.auth import get_user_model
from django.utils import timezone
from .models import MetodoPago, SesionCaja, MovimientoCaja, Revision

class Regla(ValueError):
    pass

def numero(valor, nombre, minimo=0, maximo=100_000_000):
    if type(valor) is not int or not minimo <= valor <= maximo:
        raise Regla(f'{nombre}: valor inválido.')
    return valor

def serializar(fila):
    return {k: timezone.localtime(v).isoformat(timespec='seconds') if hasattr(v, 'isoformat') else v for k,v in fila.items()}

def estado_caja():
    def filas(modelo):
        return [serializar(fila) for fila in modelo.objects.order_by(modelo._meta.pk.name).values()]
    return {
        'metodospago': filas(MetodoPago),
        'sesionescaja': filas(SesionCaja),
        'movimientoscaja': filas(MovimientoCaja),
        'usuarios': [{'usuario_id': u.pk, 'nombre_completo': u.get_full_name() or u.username}
                    for u in get_user_model().objects.all()],
        'revision': Revision.objects.get_or_create(pk=1)[0].version,
    }

def caja_abierta(d):
    caja = SesionCaja.objects.filter(fecha_cierre__isnull=True).first()
    if caja is None or caja.pk != numero(d.get('sesion_caja_id'), 'Caja', 1):
        raise Regla('La sesión de caja cambió; verifica que esté abierta.')
    return caja

def abrir_caja(d, u):
    if SesionCaja.objects.filter(fecha_cierre__isnull=True).exists():
        raise Regla('La caja ya está abierta.')
    SesionCaja.objects.create(usuario_apertura=u, fecha_apertura=timezone.now(),
                              base_inicial=numero(d.get('base_inicial'),'Base inicial'))

def cerrar_caja(d, u):
    caja = caja_abierta(d)
    caja.usuario_cierre = u
    caja.fecha_cierre = timezone.now()
    caja.monto_contado_cierre = numero(d.get('monto_contado_cierre'),'Monto contado')
    caja.save()

def movimiento_manual(d, u):
    caja = caja_abierta(d)
    tipo = d.get('tipo')
    concepto = d.get('concepto')
    if tipo not in ('ingreso','egreso'):
        raise Regla('Tipo de movimiento inválido.')
    if not isinstance(concepto,str) or not concepto.strip() or len(concepto)>2000:
        raise Regla('Escribe un concepto válido.')
    metodo = MetodoPago.objects.get(pk=numero(d.get('metodo_pago_id'),'Método',1),activo=True)
    MovimientoCaja.objects.create(sesion_caja=caja, tipo=tipo, metodo_pago=metodo,
                                  monto=numero(d.get('monto'),'Monto',1), concepto=concepto.strip(),
                                  usuario=u, fecha_hora=timezone.now())

OPERACIONES = {'abrir_caja': abrir_caja, 'cerrar_caja': cerrar_caja, 'movimiento': movimiento_manual}
