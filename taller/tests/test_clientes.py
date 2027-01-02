import json
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from taller.models import Cliente, Revision

class ClientesTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command('datos_demo',verbosity=0)
        cls.usuario = get_user_model().objects.get(username='edison@editronic.test')
    def setUp(self):
        self.client.force_login(self.usuario)
    def operar(self, datos, status=200):
        r=self.client.post(reverse('operar'),json.dumps({'accion':'cliente','datos':datos,'revision':Revision.objects.get(pk=1).version}),content_type='application/json')
        self.assertEqual(r.status_code,status,r.content[:500])
        return r.json()
    def test_alta_edicion_y_duplicados(self):
        datos={'tipo_identificacion_id':1,'identificacion':'0000009876','razon_social':'Cliente de prueba','tarifa_id':1}
        r=self.operar(datos)
        c=Cliente.objects.get(uuid=r['resultado']['uuid'])
        self.operar(datos,400)
        self.operar({**datos,'cliente_id':c.pk,'razon_social':'Nombre corregido'})
        c.refresh_from_db()
        self.assertEqual(c.razon_social,'Nombre corregido')
        self.operar({**datos,'identificacion':'abc'},400)
        self.operar({**datos,'identificacion':'0000009877','correo':'mal'},400)
        self.assertContains(self.client.get(reverse('clientes')),'Nombre corregido')
    def test_requiere_sesion(self):
        self.client.logout()
        self.assertRedirects(self.client.get(reverse('clientes')),'/')
