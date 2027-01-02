import json
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from taller.models import Cliente, OrdenReparacion, Equipo, Revision
from taller.equipos import estado_actual

class EquiposTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command('datos_demo',verbosity=0)
        cls.usuario = get_user_model().objects.get(username='edison@editronic.test')
        cls.cliente = Cliente.objects.create(tipo_identificacion_id=1, identificacion='0000009876',
                    razon_social='Cliente de prueba', tarifa_id=1, fecha_creacion=timezone.now())
    def setUp(self):
        self.client.force_login(self.usuario)
    def operar(self, accion, datos, status=200):
        r=self.client.post(reverse('operar'),json.dumps({'accion':accion,'datos':datos,'revision':Revision.objects.get(pk=1).version}),content_type='application/json')
        self.assertEqual(r.status_code,status,r.content[:500]); return r.json()
    def test_ingreso_estados_y_panel(self):
        datos={'cliente_id':self.cliente.pk,'tipo_equipo_id':1,'marca_id':1,'modelo':'Prueba','dano_reportado':'No enciende'}
        r=self.operar('ingreso_equipo',datos)
        orden=OrdenReparacion.objects.get(numero=r['resultado']['numero'])
        self.assertEqual(estado_actual(orden),'recibido')
        self.operar('ingreso_equipo',{**datos,'equipo_id':orden.equipo_id},400)
        self.operar('avance_orden',{'orden_reparacion_id':orden.pk,'codigo':'entregado'},400)
        self.operar('avance_orden',{'orden_reparacion_id':orden.pk,'codigo':'reparado','costo_estimado':5000,'diagnostico':'Reparado'})
        self.assertEqual(estado_actual(orden),'reparado')
        self.assertContains(self.client.get(reverse('inicio')),orden.numero)
        self.assertContains(self.client.get(reverse('equipos')),orden.numero)
        self.operar('avance_orden',{'orden_reparacion_id':orden.pk,'codigo':'entregado','costo_estimado':5000})
        self.assertEqual(estado_actual(orden),'entregado')
    def test_cobro_sin_costo_rechazado(self):
        r=self.operar('ingreso_equipo',{'cliente_id':self.cliente.pk,'tipo_equipo_id':1,'dano_reportado':'Prueba'})
        orden=OrdenReparacion.objects.get(numero=r['resultado']['numero'])
        self.operar('avance_orden',{'orden_reparacion_id':orden.pk,'codigo':'reparado','cobrar':True},400)
