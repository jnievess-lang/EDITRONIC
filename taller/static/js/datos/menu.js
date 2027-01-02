// Editronic · Menú y accesos

// «pagina» va desde html/. Sin ella, el enlace avisa que la pantalla aún no está lista
export const menu = [
  { grupo: 'Principal', modulos: [
    { id: 'inicio', nombre: 'Inicio', pagina: 'inicio.html' },
    { id: 'caja', nombre: 'Caja', pagina: 'caja.html' }
  ] },
  { grupo: 'Gestión', modulos: [
    { id: 'clientes', nombre: 'Clientes', pagina: 'gestion/clientes.html' },
    { id: 'equipos', nombre: 'Equipos', pagina: 'gestion/equipos.html' },
    { id: 'ventas', nombre: 'Ventas', pagina: 'gestion/ventas.html' },
    { id: 'facturas', nombre: 'Facturas', pagina: 'gestion/facturas.html' }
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
  { icono: 'ventas', nombre: 'Vender y cobrar', detalle: 'Nueva venta', pagina: 'gestion/ventas.html' },
  { icono: 'entregado', nombre: 'Entregar equipo', detalle: 'Retiro del cliente', pagina: 'gestion/equipos.html?grupo=reparado' },
  { icono: 'cliente-nuevo', nombre: 'Nuevo cliente', detalle: 'Persona o empresa', pagina: 'gestion/clientes.html#nuevo' },
  { icono: 'inventario', nombre: 'Inventario', detalle: 'Ver existencias' }
];
