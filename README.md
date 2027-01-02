# EDITRONIC

## Avance Django: Login, Inicio y Caja (Jimmy)

En esta rama se migra el trabajo de Login, Inicio y Caja con asistencia de IA. La maqueta de GitHub Pages en `app/` permanece intacta.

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

Pruebas: `python manage.py test`. No se han probado PostgreSQL ni un despliegue de Django en producción. Las pantallas independientes aún no implementadas (productos, inventario, compras, proformas, cuentas, empleados y configuración) permanecen pendientes. GitHub Pages continúa utilizando la maqueta original.

Sistema de gestión técnica y ventas para un taller: equipos que entran, se reparan y se entregan, junto con la venta de productos y la caja.

Fase actual: avance visual en HTML, CSS y JavaScript puros, con datos ficticios en arrays. El proyecto final usará Django con PostgreSQL.

## Cómo ejecutarlo

Necesita un servidor local. Si `index.html` se abre con doble clic, el navegador bloquea los módulos de JavaScript y no se puede iniciar sesión.

**Opción 1: VS Code.** No requiere Python.

1. Abrir la carpeta completa del proyecto, no un archivo suelto.
2. En Extensiones (`Ctrl + Shift + X`), instalar **Live Server**, de Ritwick Dey. Solo la primera vez.
3. Clic derecho en `app/index.html` → «Open with Live Server».

**Opción 2: Python.** Desde la carpeta del proyecto:

```
python -m http.server 4100 -d app
```

Abrir <http://localhost:4100>. Se detiene con `Ctrl + C`.

El correo y la contraseña de ejemplo están en [usuarios.js](app/js/datos/usuarios.js).

## Arquitectura

```
app/
├─ index.html       inicio de sesión
├─ html/            una página por módulo
├─ css/
│  ├─ base/         variables y estilos globales
│  ├─ componentes/  lo que comparten varias páginas
│  └─ modulos/      lo exclusivo de una página
├─ js/
│  ├─ datos/        arrays con la forma de las tablas
│  ├─ logica/       cálculos y validaciones, sin tocar la pantalla
│  └─ vistas/       lo que se pinta en pantalla
└─ assets/          iconos
docs/               arquitectura y base de datos
```

`vistas` usa `logica` y `datos`. Los nombres van en español, también los `id` y las clases.

Cómo agregar una pantalla: [docs/arquitectura.md](docs/arquitectura.md).

## Módulos

**Jimmy**
- [x] Login
- [x] Inicio
- [x] Caja

**Genesis**
- [x] Clientes
- [x] Equipos

**Daniel**
- [x] Ventas
- [x] Facturas
