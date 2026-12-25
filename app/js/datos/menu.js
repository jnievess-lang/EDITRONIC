// Editronic · Menú y accesos

// «pagina» va desde html/. Sin ella, el enlace avisa que la pantalla aún no está lista
export const menu = [
  { grupo: 'Principal', modulos: [
    { id: 'inicio', nombre: 'Inicio', pagina: 'inicio.html' },
    { id: 'caja', nombre: 'Caja', pagina: 'caja.html' }
  ] },
  { grupo: 'Gestión', modulos: [
    { id: 'clientes', nombre: 'Clientes' },
    { id: 'equipos', nombre: 'Equipos' },
    { id: 'ventas', nombre: 'Ventas' },
    { id: 'facturas', nombre: 'Facturas' }
  ] },
  { grupo: 'Inventario', modulos: [
    { id: 'productos', nombre: 'Productos' },
    { id: 'inventario', nombre: 'Inventario' },
    { id: 'inventario-equipos', nombre: 'Inventario de equipos' }
  ] },
  { grupo: 'Comercial', modulos: [
    { id: 'compras', nombre: 'Compras' },
    { id: 'proformas', nombre: 'Proformas' },
    { id: 'cuentas', nombre: 'Cuentas por cobrar' }
  ] },
  { grupo: 'Sistema', modulos: [
    { id: 'empleados', nombre: 'Empleados' },
    { id: 'configuracion', nombre: 'Configuración' }
  ] }
];

// Módulos que van en la barra inferior del móvil
export const accesos = ['inicio', 'equipos', 'ventas', 'caja'];

export const acciones = [
  { icono: 'ventas', nombre: 'Vender y cobrar', detalle: 'Nueva venta' },
  { icono: 'entregado', nombre: 'Entregar equipo', detalle: 'Retiro del cliente' },
  { icono: 'cliente-nuevo', nombre: 'Nuevo cliente', detalle: 'Persona o empresa' },
  { icono: 'inventario', nombre: 'Inventario', detalle: 'Ver existencias' }
];
