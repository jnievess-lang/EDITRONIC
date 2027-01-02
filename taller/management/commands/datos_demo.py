"""Crea una cuenta ficticia de desarrollo sin cambiar cuentas existentes."""
import os
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

class Command(BaseCommand):
    help = 'Inicializa la cuenta local de demostración.'

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError('La cuenta demo solo se permite en desarrollo.')
        User = get_user_model()
        correo = 'edison@editronic.test'
        if not User.objects.filter(username=correo).exists():
            User.objects.create_user(username=correo, email=correo, first_name='Edison',
                                     password=os.environ.get('EDITRONIC_DEMO_PASSWORD', 'taller2026'))
        self.stdout.write(self.style.SUCCESS('Cuenta de demostración lista.'))
