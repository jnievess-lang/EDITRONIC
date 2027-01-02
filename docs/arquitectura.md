# Arquitectura de EDITRONIC

## Aplicación Django

```text
EDITRONIC/
├─ editronic/                  configuración del proyecto
│  ├─ settings.py              aplicaciones, BD y recursos
│  └─ urls.py                  rutas generales (admin + aplicación)
├─ taller/
│  ├─ urls.py                  rutas del taller
│  ├─ views.py                 solicitudes, autenticación y API
│  ├─ models.py                entidades y relaciones de datos
│  ├─ caja.py, clientes.py, equipos.py, ventas.py, facturas.py
│  ├─ migrations/              esquema versionado
│  ├─ templates/taller/
│  │  ├─ base.html             HTML y recursos comunes
│  │  ├─ panel_base.html       menú, barra y estado compartidos
│  │  ├─ login.html            formulario de acceso
│  │  └─ *.html                pantallas de los seis módulos internos
│  ├─ static/
│  │  ├─ css/                  estilos de Django
│  │  ├─ js/                   interfaz conectada con Django
│  │  └─ assets/               iconos
│  ├─ tests/                   pruebas de cada módulo
│  ├─ demo/                    datos ficticios
│  └─ management/commands/     comando datos_demo
├─ app/                        prototipo independiente de GitHub Pages
├─ docs/
├─ .env.example                referencia de configuración
├─ manage.py
└─ requirements.txt
```

El navegador solicita una URL, `editronic/urls.py` delega en `taller/urls.py`
y `views.py` ejecuta la lógica correspondiente. Las pantallas heredan
`base.html`; las pantallas internas comparten `panel_base.html`.
El servidor guarda los datos con los modelos de Django y la base SQLite local.

Para agregar un módulo, crear su plantilla dentro de `taller/templates/taller/`
que herede de `panel_base.html`, registrar la ruta en `taller/urls.py`,
usar los recursos de `taller/static/` y añadir las pruebas correspondientes.
No copiar las vistas o los catálogos ficticios del prototipo como lógica del servidor.

La carpeta `app/` mantiene su propia copia de los estilos e iconos para seguir
funcionando en GitHub Pages sin Python. Los recursos de Django están bajo
`taller/static/` y se mantienen de forma independiente. Si una mejora visual
debe aparecer en las dos versiones, actualizar ambas de forma explícita.

La carpeta `media/` es el destino local reservado para futuros archivos
subidos. No se versiona ni se habilitan cargas nuevas con esta reorganización.

Ejecutar `python manage.py check`, `python manage.py test` y
`python manage.py makemigrations --check --dry-run` antes de abrir un Pull Request.

## Prototipo original (GitHub Pages)

```
EDITRONIC/
├─ docs/                  documentación
│  └─ bd/                 base de datos: tablas, decisiones, forma en JS y migración
└─ app/                   aplicación
   ├─ index.html          inicio de sesión
   ├─ html/               una página por módulo, agrupada como el menú
   │  ├─ gestion/         clientes, equipos, ventas, facturas
   │  ├─ inventario/      productos, inventario, inventario-equipos
   │  ├─ comercial/       compras, proformas, cuentas-por-cobrar
   │  └─ sistema/         empleados, configuracion
   ├─ css/
   │  ├─ base/            tokens y estilos globales
   │  ├─ componentes/     botón, chip, tarjeta, tabla, formulario, opciones, datos, menú
   │  └─ modulos/         lo exclusivo de una página
   ├─ js/
   │  ├─ datos/           arrays temporales
   │  ├─ logica/          cálculos y reglas del negocio
   │  └─ vistas/          lo que se pinta en pantalla
   └─ assets/             iconos e imágenes
```

`inicio.html` y `caja.html` van directo en `app/html/`, porque en el menú no pertenecen a ningún grupo.

`design/`, `CLAUDE.md`, `PRODUCT.md` y `DESIGN.md` son locales y no se versionan.

## Las tres capas de JS

```
vistas  →  logica
   └────→  datos
```

- **datos** no conoce a nadie. Cuando exista un backend, solo cambia esta carpeta.
- **logica** son funciones puras: reciben datos y devuelven resultados. No tocan la pantalla, por eso se prueban solas.
- **vistas** es la única capa que usa `document`.

Lo que comparten varias pantallas:

| Archivo | Contiene |
|---|---|
| `js/vistas/piezas.js` | `$`, `paginas`, `escapar`, `icono`, `chip`, `opcion`, `dato`, `saldoCaja`, `filaOrden`, `activarBuscador`, `mostrarFilas`, `mostrarMetodos`, `mostrarCoincidencias`, `mostrarErrores`, `hacerRodante` |
| `js/vistas/armazon.js` | menú, usuario, avisos (`avisar`), hojas y cerrar sesión |
| `js/logica/calculos.js` | `sumar`, `cantidad`, `opcional`, `simplificar`, `porcentaje`, `dinero`, `leerMonto`, `hora`, `tiempoDesde` |
| `js/datos/sesion.js` | abrir, leer y cerrar la sesión |
| `js/datos/catalogos.js` | marcas, estados, métodos de pago y otras listas cortas |
| `js/datos/fechas.js` | `hace`, para fechas de ejemplo contadas desde hoy, y `ahora` |
| `js/datos/guardado.js` | `leerGuardado` y `guardar`, para conservar lo registrado hasta cerrar la pestaña |
| `js/datos/identificadores.js` | `siguienteId`, `nuevoUuid` y `numeroDocumento`, para las filas nuevas |

Una pantalla interna empieza revisando `leerSesion()`, como hace `js/vistas/inicio.js`.

### Sin repetir código (DRY)

- Antes de escribir algo se busca en la tabla de arriba y en `css/componentes/`.
- Si dos pantallas necesitan lo mismo, pasa al archivo compartido; no se copia.
- Una función hace una sola cosa. Si pinta dos partes de la pantalla, son dos funciones.
- No se crean piezas «por si acaso»: lo que usa una sola pantalla se queda en ella.
- El menú, el encabezado y la hoja «Más» sí se repiten en cada HTML. En Django serán una sola plantilla.

## Un nombre por módulo

El mismo nombre en todas las carpetas. Para clientes:

| Archivo | Contiene |
|---|---|
| `html/gestion/clientes.html` | estructura de la página |
| `css/modulos/clientes.css` | estilos propios, si los necesita |
| `js/datos/clientes.js` | array de clientes |
| `js/logica/clientes.js` | validaciones y cálculos |
| `js/vistas/clientes.js` | pintar y escuchar eventos |

Un archivo se crea cuando hace falta, no por completar la tabla.

## Agregar una pantalla

1. Crear su HTML en la carpeta de su grupo, con el mismo menú y encabezado de `inicio.html`.
2. Agregar su `pagina` en `js/datos/menu.js`, para que el menú la abra.
3. Poner sus datos ficticios en `js/datos/`, sus cálculos en `js/logica/` y lo que se pinta en `js/vistas/`.
4. Crear su CSS en `css/modulos/` solo si los componentes que ya existen no alcanzan.
