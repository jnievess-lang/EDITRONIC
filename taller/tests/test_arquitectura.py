"""Regresiones de la reorganización: rutas, plantillas y recursos propios."""
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.staticfiles import finders
from django.core.management import call_command
from django.test import SimpleTestCase, TestCase, override_settings
from django.urls import reverse


class RecursosTest(SimpleTestCase):
    def test_estructura_unificada(self):
        raiz = Path(settings.BASE_DIR)
        self.assertFalse((raiz / 'app').exists())
        self.assertFalse((raiz / 'templates').exists())
        self.assertFalse((raiz / 'static').exists())
        self.assertTrue((raiz / 'taller' / 'templates' / 'taller').is_dir())
        self.assertTrue((raiz / 'taller' / 'static').is_dir())
        self.assertEqual(settings.TEMPLATES[0]['DIRS'], [])
        self.assertTrue(settings.TEMPLATES[0]['APP_DIRS'])
        self.assertEqual(list(settings.STATICFILES_DIRS), [])

    def test_recursos_independientes_del_prototipo(self):
        static = Path(settings.BASE_DIR) / 'taller' / 'static'
        for modulo in ('entrada', 'inicio', 'caja', 'clientes', 'equipos', 'ventas', 'facturas'):
            for ruta in (f'css/modulos/{modulo}.css', f'js/vistas/{modulo}.js'):
                with self.subTest(ruta=ruta):
                    self.assertEqual(Path(finders.find(ruta)).resolve(), (static / ruta).resolve())
        for ruta in ('assets/iconos/iconos.svg', 'assets/iconos/sello.svg'):
            self.assertEqual(Path(finders.find(ruta)).resolve(), (static / ruta).resolve())

    def test_rutas_se_conservan(self):
        rutas = {
            'entrada': '/', 'inicio': '/html/inicio.html', 'caja': '/html/caja.html',
            'clientes': '/html/gestion/clientes.html', 'equipos': '/html/gestion/equipos.html',
            'ventas': '/html/gestion/ventas.html', 'facturas': '/html/gestion/facturas.html',
            'operar': '/api/operar/', 'salir': '/salir/',
        }
        for nombre, ruta in rutas.items():
            self.assertEqual(reverse(nombre), ruta)


class PlantillasTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command('datos_demo', verbosity=0)
        cls.usuario = get_user_model().objects.get(username='edison@editronic.test')

    def test_login_hereda_base(self):
        for ruta in ('/', '/index.html'):
            r = self.client.get(ruta)
            self.assertTemplateUsed(r, 'taller/login.html')
            self.assertTemplateUsed(r, 'taller/base.html')
            self.assertContains(r, 'Editronic')
            self.assertContains(r, 'csrfmiddlewaretoken')

    def test_paginas_heredan_panel(self):
        self.client.force_login(self.usuario)
        for nombre in ('inicio', 'caja', 'clientes', 'equipos', 'ventas', 'facturas'):
            with self.subTest(nombre=nombre):
                r = self.client.get(reverse(nombre))
                self.assertEqual(r.status_code, 200)
                self.assertTemplateUsed(r, f'taller/{nombre}.html')
                self.assertTemplateUsed(r, 'taller/panel_base.html')
                self.assertTemplateUsed(r, 'taller/base.html')
                self.assertContains(r, 'id="estado-taller"', count=1)
                self.assertContains(r, 'id="menu"', count=1)
                self.assertContains(r, f'/static/js/vistas/{nombre}.js', count=1)
