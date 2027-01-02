# EDITRONIC

## Aplicación Django

EDITRONIC utiliza Django para la lógica y la persistencia de los siete módulos implementados. El proyecto mantiene una sola aplicación web: Django sirve las plantillas, los recursos estáticos y la lógica conectada a la base de datos.

Ejecutar desde CMD:

```bat
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py datos_demo
python manage.py runserver
```

Abrir http://127.0.0.1:8000/. Cuenta de prueba local: `edison@editronic.test` / `taller2026`. No usar en producción.

La caja se abre desde el panel. Sus sesiones, movimientos y cierres se guardan en SQLite con validación en el servidor y control de solicitudes concurrentes. La cuenta demo y los métodos de pago se crean sin borrar datos. Clientes y Equipos (Génesis) se integran con registro, edición, historial y estados persistentes. El panel consulta las órdenes reales. Ventas (Daniel) se integra con precios, existencias, cobros de reparaciones y comprobantes internos calculados por Django. Facturas (Daniel) permite consultar comprobantes, registrar abonos y anular operaciones con devolución de caja e inventario. Se trata de comprobantes internos, no emisión electrónica SRI. Los productos y las existencias de demostración son ficticios.

Verificación: `python manage.py check`, `python manage.py test`, `python manage.py makemigrations --check --dry-run` y `python manage.py collectstatic --noinput`. No se han probado PostgreSQL ni un despliegue de Django en producción. Las pantallas independientes aún no implementadas (productos, inventario, compras, proformas, cuentas, empleados y configuración) permanecen pendientes.

Sistema de gestión técnica y ventas para un taller: equipos que entran, se reparan y se entregan, junto con la venta de productos y la caja.

Fase actual: aplicación Django con SQLite local. PostgreSQL está previsto para una etapa posterior.

## Arquitectura

La aplicación Django centraliza la lógica, las pruebas, las plantillas y los recursos estáticos en `taller/`. La antigua maqueta estática se retiró del árbol activo y permanece accesible en el historial de Git. GitHub Pages no puede ejecutar el servidor Django.

```text
editronic/              configuración y rutas generales
taller/
├─ urls.py              rutas de la aplicación
├─ views.py             autenticación y solicitudes
├─ models.py            modelos de datos
├─ migrations/         historial de la estructura de datos
├─ templates/taller/   base, panel compartido y pantallas
├─ static/             CSS, JS e iconos
├─ tests/              pruebas por módulo y de arquitectura
├─ management/         comando de datos ficticios
└─ demo/               catálogos y productos ficticios
docs/                  documentación
manage.py              comandos de Django
requirements.txt       dependencias
.env.example           variables de entorno de ejemplo
```

La configuración conserva SQLite y las cuatro migraciones existentes. Se mantienen las URLs del navegador y los nombres usados por JavaScript. La clave local, `db.sqlite3`, `venv/`, `.env` y `media/` no se suben a Git. `.env.example` es una referencia: Django lee las variables del entorno del proceso, no carga el archivo automáticamente.

Cómo agregar una pantalla: [docs/arquitectura.md](docs/arquitectura.md).

## Módulos

**Jimmy**
- [x] Login
- [x] Inicio
- [x] Caja

**Génesis**
- [x] Clientes
- [x] Equipos

**Daniel**
- [x] Ventas
- [x] Facturas

