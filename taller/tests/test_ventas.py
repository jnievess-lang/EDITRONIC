import json
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from taller.models import Cliente, Revision, Producto, Factura, SesionCaja, OrdenReparacion
from taller.ventas import stock, neto

class VentasTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command('datos_demo',verbosity=0)
        cls.usuario=get_user_model().objects.get(username='edison@editronic.test')
        cls.cliente=Cliente.objects.create(tipo_identificacion_id=1,identificacion='0000009876',razon_social='Prueba',tarifa_id=1,fecha_creacion=timezone.now())
        SesionCaja.objects.create(usuario_apertura=cls.usuario,fecha_apertura=timezone.now(),base_inicial=10000)
    def setUp(self):
        self.client.force_login(self.usuario)
    def operar(self,accion,datos,status=200):
        r=self.client.post(reverse('operar'),json.dumps({'accion':accion,'datos':datos,'revision':Revision.objects.get(pk=1).version}),content_type='application/json')
        self.assertEqual(r.status_code,status,r.content[:500]);return r.json()
    def test_venta_stock_precio_y_pago(self):
        p=next(p for p in Producto.objects.filter(activo=True,categoria_producto__es_servicio=False) if stock(p)>0)
        antes=stock(p)
        datos={'cliente_id':self.cliente.pk,'elegidos':[{'producto_id':p.pk,'cantidad':1,'precio':1}],'metodo_pago_id':1,'pago':'completo','monto':1}
        r=self.operar('venta',datos)
        f=Factura.objects.get(numero=r['resultado']['numero'])
        self.assertGreater(f.total,1)
        self.assertEqual(neto(f),f.total)
        self.assertEqual(stock(p),antes-1)
        self.operar('venta',{**datos,'elegidos':[{'producto_id':p.pk,'cantidad':10000}]},400)
        self.assertContains(self.client.get(reverse('ventas')),f.numero)
    def test_cobro_de_reparacion_una_sola_vez(self):
        r=self.operar('ingreso_equipo',{'cliente_id':self.cliente.pk,'tipo_equipo_id':1,'dano_reportado':'Prueba'})
        orden=OrdenReparacion.objects.get(numero=r['resultado']['numero'])
        r=self.operar('avance_orden',{'orden_reparacion_id':orden.pk,'codigo':'reparado','costo_estimado':5000,'cobrar':True})
        datos={'cliente_id':self.cliente.pk,'elegidos':[r['resultado']['elegido']],'orden_reparacion_id':orden.pk,'metodo_pago_id':1,'pago':'completo','monto':1}
        r=self.operar('venta',datos)
        f=Factura.objects.get(numero=r['resultado']['numero'])
        self.assertEqual(f.total,5000)
        self.assertEqual(neto(f),5000)
        self.operar('venta',datos,400)
