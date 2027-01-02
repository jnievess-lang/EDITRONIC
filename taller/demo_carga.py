"""Carga catálogos ficticios solo si están vacíos, sin eliminar registros."""
import json
from pathlib import Path
from django.db import connection
from django.core.management.color import no_style

def cargar_catalogo(nombre, modelo):
    if modelo.objects.exists():
        return
    filas = json.loads((Path(__file__).parent / 'demo' / (nombre + '.json')).read_text(encoding='utf-8'))
    modelo.objects.bulk_create([modelo(**fila) for fila in filas])
    with connection.cursor() as cursor:
        for sql in connection.ops.sequence_reset_sql(no_style(), [modelo]):
            cursor.execute(sql)
