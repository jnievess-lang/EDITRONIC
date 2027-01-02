"""Modelos de caja: importes en centavos enteros."""
import uuid
from django.conf import settings
from django.db import models


class MetodoPago(models.Model):
    metodo_pago_id = models.BigAutoField(primary_key=True)
    nombre = models.CharField(max_length=255)
    es_efectivo = models.BooleanField(default=True)
    activo = models.BooleanField(default=True)


class SesionCaja(models.Model):
    sesion_caja_id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    usuario_apertura = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+")
    fecha_apertura = models.DateTimeField()
    base_inicial = models.PositiveBigIntegerField()
    usuario_cierre = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    fecha_cierre = models.DateTimeField(null=True, blank=True)
    monto_contado_cierre = models.PositiveBigIntegerField(null=True, blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(models.Value(1), condition=models.Q(fecha_cierre__isnull=True), name="una_caja_abierta")]


class MovimientoCaja(models.Model):
    movimiento_caja_id = models.BigAutoField(primary_key=True)
    sesion_caja = models.ForeignKey('SesionCaja', on_delete=models.PROTECT, related_name="+")
    tipo = models.CharField(max_length=255)
    metodo_pago = models.ForeignKey('MetodoPago', on_delete=models.PROTECT, related_name="+")
    monto = models.PositiveBigIntegerField()
    concepto = models.TextField()
    # Referencia reservada hasta que se integre Facturas.
    factura_id = models.PositiveBigIntegerField(null=True, blank=True)
    compra_id = models.PositiveBigIntegerField(null=True, blank=True)
    fecha_hora = models.DateTimeField()
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+")


class Revision(models.Model):
    version = models.PositiveBigIntegerField(default=0)


class Tarifa(models.Model):
    tarifa_id = models.BigAutoField(primary_key=True)
    nombre = models.CharField(max_length=255)
    es_predeterminada = models.BooleanField(default=True)
    activo = models.BooleanField(default=True)


class TipoIdentificacion(models.Model):
    tipo_identificacion_id = models.BigAutoField(primary_key=True)
    codigo = models.CharField(max_length=255, unique=True)
    nombre = models.CharField(max_length=255)
    codigo_sri = models.CharField(max_length=255, null=True, blank=True)
    activo = models.BooleanField(default=True)


class Cliente(models.Model):
    cliente_id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    tipo_identificacion = models.ForeignKey('TipoIdentificacion', on_delete=models.PROTECT, related_name="+")
    identificacion = models.CharField(max_length=255, unique=True)
    razon_social = models.CharField(max_length=255)
    telefono = models.CharField(max_length=255, null=True, blank=True)
    correo = models.CharField(max_length=255, null=True, blank=True)
    direccion = models.TextField(null=True, blank=True)
    tarifa = models.ForeignKey('Tarifa', on_delete=models.PROTECT, related_name="+")
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField()
