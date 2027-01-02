import json
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from taller.models import Cliente, Producto, Factura, Revision, SesionCaja
from taller.ventas import stock, neto

class FacturasTest(TestCase):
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
    def test_abono_anulacion_y_devolucion(self):
        p=next(p for p in Producto.objects.filter(activo=True,categoria_producto__es_servicio=False) if stock(p)>0)
        anterior=stock(p)
        datos={'cliente_id':self.cliente.pk,'elegidos':[{'producto_id':p.pk,'cantidad':1}],'metodo_pago_id':1,'pago':'parcial','monto':0}
        r=self.operar('venta',datos)
        f=Factura.objects.get(numero=r['resultado']['numero'])
        self.assertEqual(stock(p),anterior-1)
        self.assertEqual(neto(f),0)
        self.operar('abono',{'factura_id':f.pk,'metodo_pago_id':1,'monto':f.total+1},400)
        self.operar('abono',{'factura_id':f.pk,'metodo_pago_id':1,'monto':f.total})
        self.assertEqual(neto(f),f.total)
        self.assertContains(self.client.get(reverse('facturas')),f.numero)
        self.operar('anulacion',{'factura_id':f.pk,'motivo_anulacion':'Prueba'})
        f.refresh_from_db()
        self.assertIsNotNone(f.fecha_anulacion)
        self.assertEqual(stock(p),anterior)
        self.assertEqual(neto(f),0)
        self.operar('anulacion',{'factura_id':f.pk,'motivo_anulacion':'Repetida'},400)
        self.operar('abono',{'factura_id':f.pk,'metodo_pago_id':1,'monto':1},400)
    def test_pantalla_autenticada(self):
        self.assertContains(self.client.get(reverse('facturas')),'estado-taller')
        self.client.logout();self.assertRedirects(self.client.get(reverse('facturas')),'/')
