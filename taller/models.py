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
    factura = models.ForeignKey("Factura", on_delete=models.PROTECT, related_name="+", null=True, blank=True)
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


class CategoriaProducto(models.Model):
    categoria_producto_id = models.BigAutoField(primary_key=True)
    nombre = models.CharField(max_length=255)
    es_servicio = models.BooleanField(default=False)
    activo = models.BooleanField(default=True)


class TipoIVA(models.Model):
    tipo_iva_id = models.BigAutoField(primary_key=True)
    nombre = models.CharField(max_length=255)
    porcentaje = models.PositiveBigIntegerField()
    codigo_sri = models.CharField(max_length=255, null=True, blank=True)
    activo = models.BooleanField(default=True)


class Producto(models.Model):
    producto_id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    codigo = models.CharField(max_length=255, unique=True)
    nombre = models.CharField(max_length=255)
    categoria_producto = models.ForeignKey('CategoriaProducto', on_delete=models.PROTECT, related_name="+")
    marca = models.ForeignKey('Marca', on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    tipo_iva = models.ForeignKey('TipoIVA', on_delete=models.PROTECT, related_name="+")
    calidad_repuesto = models.CharField(max_length=255, null=True, blank=True)
    precio_compra = models.PositiveBigIntegerField(null=True, blank=True)
    stock_minimo = models.PositiveBigIntegerField()
    activo = models.BooleanField(default=True)


class PrecioProducto(models.Model):
    producto = models.ForeignKey('Producto', on_delete=models.PROTECT, related_name="+")
    tarifa = models.ForeignKey('Tarifa', on_delete=models.PROTECT, related_name="+")
    precio = models.PositiveBigIntegerField()

    class Meta:
        constraints = [models.UniqueConstraint(fields=["producto", "tarifa"], name="precio_por_tarifa")]


class Factura(models.Model):
    factura_id = models.BigAutoField(primary_key=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    numero = models.CharField(max_length=255, unique=True)
    cliente = models.ForeignKey('Cliente', on_delete=models.PROTECT, related_name="+")
    cliente_identificacion = models.CharField(max_length=255)
    cliente_razon_social = models.CharField(max_length=255)
    cliente_direccion = models.TextField(null=True, blank=True)
    orden_reparacion = models.ForeignKey('OrdenReparacion', on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    proforma_id = models.PositiveBigIntegerField(null=True, blank=True)
    fecha_emision = models.DateTimeField()
    subtotal_sin_iva = models.PositiveBigIntegerField()
    total_descuento = models.PositiveBigIntegerField()
    total_iva = models.PositiveBigIntegerField()
    total = models.PositiveBigIntegerField()
    fecha_anulacion = models.DateTimeField(null=True, blank=True)
    motivo_anulacion = models.TextField(null=True, blank=True)
    usuario_anulacion = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    pdf_archivo_id = models.PositiveBigIntegerField(null=True, blank=True)
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+")

    class Meta:
        constraints = [models.UniqueConstraint(fields=["orden_reparacion"], condition=models.Q(fecha_anulacion__isnull=True, orden_reparacion__isnull=False), name="factura_vigente_por_orden")]


class DetalleFactura(models.Model):
    detalle_factura_id = models.BigAutoField(primary_key=True)
    factura = models.ForeignKey('Factura', on_delete=models.PROTECT, related_name="+")
    producto = models.ForeignKey('Producto', on_delete=models.PROTECT, related_name="+")
    tarifa = models.ForeignKey('Tarifa', on_delete=models.PROTECT, related_name="+")
    descripcion = models.TextField()
    cantidad = models.PositiveBigIntegerField()
    precio_unitario = models.PositiveBigIntegerField()
    descuento = models.PositiveBigIntegerField()
    porcentaje_iva = models.PositiveBigIntegerField()
    costo_unitario = models.PositiveBigIntegerField(null=True, blank=True)


class MovimientoInventario(models.Model):
    movimiento_inventario_id = models.BigAutoField(primary_key=True)
    producto = models.ForeignKey('Producto', on_delete=models.PROTECT, related_name="+")
    tipo = models.CharField(max_length=255)
    motivo = models.CharField(max_length=255)
    cantidad = models.PositiveBigIntegerField()
    costo_unitario = models.PositiveBigIntegerField(null=True, blank=True)
    factura = models.ForeignKey('Factura', on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    compra_id = models.PositiveBigIntegerField(null=True, blank=True)
    orden_reparacion = models.ForeignKey('OrdenReparacion', on_delete=models.PROTECT, related_name="+", null=True, blank=True)
    observacion = models.TextField(null=True, blank=True)
    fecha_hora = models.DateTimeField()
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="+")
