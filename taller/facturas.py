"""Abonos y devoluciones de comprobantes internos."""
from django.utils import timezone
from . import models as m
from .clientes import exigir, obtener, texto
from .caja import numero
from .ventas import caja_abierta, metodo_pago, movimiento, inventario, neto

def abonar(d, u):
    caja = caja_abierta()
    factura = obtener(m.Factura, d.get('factura_id'), fecha_anulacion__isnull=True)
    monto = numero(d.get('monto'), 'Abono', 1)
    exigir(monto <= factura.total - neto(factura), 'El abono supera el saldo de la factura.')
    movimiento(caja, 'ingreso', metodo_pago(d.get('metodo_pago_id')), monto, f'Abono de {factura.numero}', u, factura)

def anular(d, u):
    caja = caja_abierta()
    factura = obtener(m.Factura, d.get('factura_id'), fecha_anulacion__isnull=True)
    motivo = texto(d.get('motivo_anulacion'), 'Motivo', True, 2000)
    for metodo in m.MetodoPago.objects.all():
        monto = neto(factura, metodo)
        if monto > 0:
            movimiento(caja, 'egreso', metodo, monto, f'Devolución de {factura.numero}', u, factura)
    for mov in m.MovimientoInventario.objects.filter(factura=factura, motivo='venta', tipo='salida'):
        inventario(factura, mov.producto, 'entrada', 'anulacion', mov.cantidad, u)
    factura.fecha_anulacion = timezone.now()
    factura.motivo_anulacion = motivo
    factura.usuario_anulacion = u
    factura.save()
