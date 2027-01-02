from django.test import TestCase, Client, override_settings
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse

class AutenticacionTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command('datos_demo', verbosity=0)
        cls.usuario = get_user_model().objects.get(username='edison@editronic.test')

    def test_login_y_logout(self):
        self.assertRedirects(self.client.get(reverse('inicio')), '/')
        self.assertContains(self.client.get('/'), 'Entra a tu taller')
        self.assertRedirects(self.client.post('/', {'correo': self.usuario.username, 'clave': 'taller2026'}), reverse('inicio'))
        self.assertContains(self.client.get(reverse('inicio')), 'Panel principal')
        self.assertRedirects(self.client.post(reverse('salir')), '/')
        self.assertRedirects(self.client.get(reverse('inicio')), '/')

    def test_csrf_y_clave_hash(self):
        cliente = Client(enforce_csrf_checks=True)
        cliente.get('/')
        self.assertEqual(cliente.post('/', {'correo': self.usuario.username, 'clave':'taller2026'}).status_code, 403)
        token = cliente.cookies['csrftoken'].value
        self.assertRedirects(cliente.post('/', {'correo': self.usuario.username, 'clave':'taller2026', 'csrfmiddlewaretoken':token}), reverse('inicio'))
        self.assertNotEqual(self.usuario.password, 'taller2026')
        self.assertTrue(self.usuario.check_password('taller2026'))

    def test_panel_y_recursos(self):
        self.client.force_login(self.usuario)
        r = self.client.get(reverse('inicio'))
        self.assertContains(r, 'estado-taller')
        self.assertContains(r, 'Panel principal')
        self.assertTrue(r.context['estado']['ordenes_disponibles'])
        self.assertNotContains(r, 'taller2026')
        from django.contrib.staticfiles import finders
        for ruta in ('js/vistas/inicio.js', 'css/modulos/inicio.css', 'assets/iconos/iconos.svg'):
            self.assertTrue(finders.find(ruta))

class CajaTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command('datos_demo', verbosity=0)
        cls.usuario = get_user_model().objects.get(username='edison@editronic.test')

    def setUp(self):
        self.client.force_login(self.usuario)

    def operar(self, accion, datos, status=200, revision=None):
        import json
        from taller.models import Revision
        if revision is None:
            revision = Revision.objects.get(pk=1).version
        r = self.client.post(reverse('operar'), json.dumps({'accion': accion, 'datos':datos,'revision':revision}), content_type='application/json')
        self.assertEqual(r.status_code,status,r.content[:500])
        return r.json()

    def test_apertura_movimiento_y_cierre(self):
        from taller.models import SesionCaja, MovimientoCaja, MetodoPago
        self.assertContains(self.client.get(reverse('caja')), 'estado-taller')
        self.operar('abrir_caja',{'base_inicial':15000})
        caja = SesionCaja.objects.get(fecha_cierre__isnull=True)
        metodo = MetodoPago.objects.get(nombre='Efectivo')
        self.operar('movimiento',{'sesion_caja_id':caja.pk,'tipo':'ingreso','metodo_pago_id':metodo.pk,'monto':5000,'concepto':'Prueba'})
        self.assertEqual(MovimientoCaja.objects.get(sesion_caja=caja).monto,5000)
        self.operar('cerrar_caja',{'sesion_caja_id':caja.pk,'monto_contado_cierre':20000})
        caja.refresh_from_db()
        self.assertIsNotNone(caja.fecha_cierre)
        self.assertEqual(caja.monto_contado_cierre,20000)
        self.operar('abrir_caja',{'base_inicial':10000})
        self.assertEqual(SesionCaja.objects.get(fecha_cierre__isnull=True).base_inicial,10000)

    def test_conflicto_validaciones_y_permisos(self):
        from taller.models import Revision, SesionCaja
        rev = Revision.objects.get(pk=1).version
        self.operar('abrir_caja',{'base_inicial':-1},400)
        self.assertEqual(Revision.objects.get(pk=1).version,rev)
        self.operar('abrir_caja',{'base_inicial':500})
        self.operar('abrir_caja',{'base_inicial':500},409,revision=rev)
        self.operar('abrir_caja',{'base_inicial':500},400)
        self.operar('venta',{},400)
        self.assertEqual(SesionCaja.objects.filter(fecha_cierre__isnull=True).count(),1)
        self.client.logout()
        self.assertRedirects(self.client.get(reverse('caja')), '/')
        self.assertEqual(self.client.post(reverse('operar'), '{}', content_type='application/json').status_code, 401)

    def test_demo_no_reemplaza_datos(self):
        from taller.models import SesionCaja, MetodoPago
        self.operar('abrir_caja',{'base_inicial':123})
        with override_settings(DEBUG=True):
            call_command('datos_demo',verbosity=0)
        self.assertEqual(SesionCaja.objects.get(fecha_cierre__isnull=True).base_inicial,123)
        self.assertEqual(MetodoPago.objects.count(),3)
