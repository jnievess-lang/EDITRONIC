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


class EstadoOrden(models.Model):
    estado_orden_id = models.BigAutoField(primary_key=True)
    codigo = models.CharField(max_length=255, unique=True)
    nombre = models.CharField(max_length=255)
    orden = models.PositiveBigIntegerField()
    es_final = models.BooleanField(default=False)
    inicia_garantia = models.BooleanField(default=False)


class Marca(models.Model):
    marca_id = models.BigAutoField(primary_key=True)
    nombre = models.CharField(max_length=255)
    activo = models.BooleanField(default=True)


class TipoEquipo(models.Model):
    tipo_equipo_id = models.BigAutoField(primary_key=True)
    nombre = models.CharField(max_length=255)
    dias_garantia = models.PositiveBigIntegerField()
    activo = models.BooleanField(default=True)


class Equipo(models.Model):
    equipo_id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    cliente = models.ForeignKey('Cliente', on_delete=models.PROTECT, related_name="+")
    tipo_equipo = models.ForeignKey('TipoEquipo', on_delete=models.PROTECT, related_name="+")
    marca = models.ForeignKey('Marca', on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    modelo = models.CharField(max_length=255, null=True, blank=True)
    serie = models.CharField(max_length=255, null=True, blank=True)
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField()


class OrdenReparacion(models.Model):
    orden_reparacion_id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    numero = models.CharField(max_length=255, unique=True)
    equipo = models.ForeignKey('Equipo', on_delete=models.PROTECT, related_name="+")
    cliente = models.ForeignKey('Cliente', on_delete=models.PROTECT, related_name="+")
    tecnico = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    dano_reportado = models.TextField()
    accesorios = models.TextField(null=True, blank=True)
    observaciones = models.TextField(null=True, blank=True)
    diagnostico = models.TextField(null=True, blank=True)
    costo_estimado = models.PositiveBigIntegerField(null=True, blank=True)
    fecha_ingreso = models.DateTimeField()
    fecha_entrega_estimada = models.DateTimeField(null=True, blank=True)
    dias_garantia = models.PositiveBigIntegerField()
    orden_garantia = models.ForeignKey('OrdenReparacion', on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    pdf_ingreso_archivo_id = models.PositiveBigIntegerField(null=True, blank=True)
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+")


class HistorialEstadoOrden(models.Model):
    historial_estado_orden_id = models.BigAutoField(primary_key=True)
    orden_reparacion = models.ForeignKey('OrdenReparacion', on_delete=models.PROTECT, related_name="+")
    estado_orden = models.ForeignKey('EstadoOrden', on_delete=models.PROTECT, related_name="+")
    fecha_hora = models.DateTimeField()
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+")
    observacion = models.TextField(null=True, blank=True)
