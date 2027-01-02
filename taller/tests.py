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
        self.assertContains(self.client.get(reverse('inicio')), 'EDITRONIC')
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
