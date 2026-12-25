# EDITRONIC

Sistema de gestión técnica y ventas para un taller: equipos que entran, se reparan y se entregan, junto con la venta de productos y la caja.

Fase actual: avance visual en HTML, CSS y JavaScript puros, con datos ficticios en arrays. El proyecto final usará Django con PostgreSQL.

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

Cómo levantarla y agregar una pantalla: [docs/arquitectura.md](docs/arquitectura.md).

## Módulos

**Jimmy**
- [x] Login
- [x] Inicio
- [x] Caja

**Genesis**
- [ ] Clientes
- [ ] Equipos

**Daniel**
- [ ] Ventas
- [ ] Facturas
