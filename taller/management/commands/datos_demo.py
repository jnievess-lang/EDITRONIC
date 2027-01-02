"""Crea una cuenta ficticia de desarrollo sin cambiar cuentas existentes."""
import os
from django.conf import settings
from taller.models import MetodoPago, Revision, Tarifa, TipoIdentificacion, Cliente, EstadoOrden, TipoEquipo, Marca, CategoriaProducto, TipoIVA, Producto, PrecioProducto, MovimientoInventario
from taller.demo_carga import cargar_catalogo
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

class Command(BaseCommand):
    help = 'Inicializa la cuenta local de demostración.'

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError('La cuenta demo solo se permite en desarrollo.')
        User = get_user_model()
        correo = 'edison@editronic.test'
        if not User.objects.filter(username=correo).exists():
            User.objects.create_user(username=correo, email=correo, first_name='Edison',
                                     password=os.environ.get('EDITRONIC_DEMO_PASSWORD', 'taller2026'))
        for nombre, es_efectivo in [('Efectivo', True), ('Transferencia', False), ('Tarjeta', False)]:
            MetodoPago.objects.get_or_create(nombre=nombre, defaults={'es_efectivo': es_efectivo, 'activo': True})
        Revision.objects.get_or_create(pk=1)
        cargar_catalogo('estadosorden', EstadoOrden)
        cargar_catalogo('tiposequipo', TipoEquipo)
        cargar_catalogo('marcas', Marca)
        cargar_catalogo('tarifas', Tarifa)
        cargar_catalogo('tiposidentificacion', TipoIdentificacion)
        tipo = TipoIdentificacion.objects.filter(codigo='consumidor_final').first()
        tarifa = Tarifa.objects.filter(es_predeterminada=True).first()
        if tipo and tarifa:
            Cliente.objects.get_or_create(identificacion='9999999999999', defaults={
                'tipo_identificacion': tipo, 'tarifa': tarifa, 'razon_social': 'Consumidor final',
                'fecha_creacion': timezone.now()})
        cargar_catalogo('categoriasproducto', CategoriaProducto)
        cargar_catalogo('tiposiva', TipoIVA)
        if not Producto.objects.exists():
            cargar_catalogo('productos', Producto)
            cargar_catalogo('preciosproducto', PrecioProducto)
            usuario = User.objects.get(username=correo)
            import json
            from pathlib import Path
            filas = json.loads((Path(__file__).resolve().parents[2] / 'demo' / 'stock_inicial.json').read_text(encoding='utf-8'))
            for fila in filas:
                MovimientoInventario.objects.create(producto_id=fila['producto_id'], tipo='entrada', motivo='inicial',
                    cantidad=fila['cantidad'], costo_unitario=fila['costo_unitario'], usuario=usuario, fecha_hora=timezone.now())
        self.stdout.write(self.style.SUCCESS('Cuenta y catálogos de demostración listos.'))
