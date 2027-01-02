# Arquitectura de EDITRONIC

EDITRONIC mantiene una única aplicación Django.

```text
EDITRONIC/
├─ editronic/                  configuración del proyecto
│  ├─ settings.py
│  ├─ urls.py
│  ├─ asgi.py
│  └─ wsgi.py
├─ taller/                     lógica y persistencia
│  ├─ apps.py, admin.py, models.py, views.py, urls.py
│  ├─ caja.py, clientes.py, equipos.py, ventas.py, facturas.py
│  ├─ migrations/             esquema versionado
│  ├─ tests/                  pruebas de módulos y arquitectura
│  ├─ demo/                   catálogos ficticios
│  ├─ management/commands/   comando datos_demo
│  ├─ templates/taller/       base, panel y pantallas
│  │  ├─ base.html
│  │  ├─ panel_base.html
│  │  ├─ login.html
│  │  └─ *.html               módulos internos
│  └─ static/
│     ├─ css/
│     ├─ js/
│     └─ assets/
├─ docs/
├─ .env.example
├─ .gitignore
├─ manage.py
├─ README.md
└─ requirements.txt
```

El navegador solicita una URL, `editronic/urls.py` delega en `taller/urls.py`
y las vistas ejecutan la lógica correspondiente. Las pantallas heredan
`base.html`; las pantallas internas comparten `panel_base.html`.
Django guarda los datos mediante sus modelos y SQLite local.

Los recursos se resuelven con el tag de Django `static`. La carpeta
`staticfiles/` es el destino generado por `collectstatic`, no otra copia
de código fuente. `media/` es el destino reservado para archivos subidos.
El entorno virtual, la base de datos local, las claves y `.env` no se versionan.
No se crean migraciones nuevas por esta reorganización de carpetas.

## Agregar un módulo

1. Crear su plantilla en `taller/templates/taller/`, heredando de `panel_base.html`.
2. Registrar su ruta en `taller/urls.py` y su lógica en `taller/`.
3. Usar los recursos compartidos de `taller/static/`; añadir CSS y JavaScript propios solo si hacen falta.
4. Añadir pruebas de ruta, permisos, persistencia y reglas de negocio.

## Capas JavaScript

- `taller/static/js/datos/`: adaptación del estado y las solicitudes de Django.
- `taller/static/js/logica/`: cálculos y validaciones de interfaz.
- `taller/static/js/vistas/`: representación de los datos y eventos del navegador.
- Las operaciones persistentes y validaciones decisivas se ejecutan en el servidor.

## Verificación

Ejecutar `python manage.py check`, `python manage.py test` y
`python manage.py makemigrations --check --dry-run` antes de integrar cambios.
La antigua maqueta independiente está en el historial de Git, no en el árbol
activo del proyecto. Los documentos históricos en `docs/bd/` describen la
etapa de prototipado y el plan de migración; no son instrucciones de ejecución
de la aplicación actual.
