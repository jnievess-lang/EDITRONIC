// Editronic · Productos e inventario de ejemplo

import { ahora, hace } from './fechas.js';
import { guardar, leerGuardado } from './guardado.js';
import { siguienteId } from './identificadores.js';

export const productos = [
  { producto_id: 1, uuid: 'a64c568a-670d-47ed-83a3-d5234135495c', codigo: 'A0001', nombre: 'Cargador para laptop', categoria_producto_id: 1, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: 2000, stock_minimo: 3, activo: true },
  { producto_id: 2, uuid: '3e78c4b3-5324-489e-a990-76ab3aeafabf', codigo: 'A0002', nombre: 'Mouse inalámbrico', categoria_producto_id: 1, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: 800, stock_minimo: 5, activo: true },
  { producto_id: 3, uuid: '3aaf8100-00a5-48ca-a14e-2b70fd790da1', codigo: 'A0003', nombre: 'Teclado USB', categoria_producto_id: 1, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: 1000, stock_minimo: 5, activo: true },
  { producto_id: 4, uuid: '149a7e3b-e551-40db-abd5-11979e3ca123', codigo: 'A0004', nombre: 'Memoria USB 64 GB', categoria_producto_id: 1, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: 650, stock_minimo: 5, activo: true },
  { producto_id: 5, uuid: 'f3469fb0-56d3-4173-9913-6e9af4707318', codigo: 'A0005', nombre: 'Resma de papel A4', categoria_producto_id: 1, marca_id: null, tipo_iva_id: 2, calidad_repuesto: null, precio_compra: 350, stock_minimo: 5, activo: true },
  { producto_id: 6, uuid: '19e57d73-2582-42aa-9dc5-0f8577496258', codigo: 'R0001', nombre: 'Teclado para laptop', categoria_producto_id: 2, marca_id: null, tipo_iva_id: 1, calidad_repuesto: 'generico', precio_compra: 4000, stock_minimo: 2, activo: true },
  { producto_id: 7, uuid: '11b2f430-bcc7-4dd6-b557-d103ab4a7573', codigo: 'R0002', nombre: 'Pantalla para laptop de 15,6"', categoria_producto_id: 2, marca_id: null, tipo_iva_id: 1, calidad_repuesto: 'oem', precio_compra: 7500, stock_minimo: 1, activo: true },
  { producto_id: 8, uuid: '49238b76-3222-4dba-97b0-5b36d0d535d4', codigo: 'R0003', nombre: 'Fuente para consola', categoria_producto_id: 2, marca_id: null, tipo_iva_id: 1, calidad_repuesto: 'original', precio_compra: null, stock_minimo: 1, activo: true },
  { producto_id: 9, uuid: '288561c6-183c-4a08-aee8-3b63ed91d194', codigo: 'R0004', nombre: 'Lector para consola', categoria_producto_id: 2, marca_id: null, tipo_iva_id: 1, calidad_repuesto: 'original', precio_compra: 9000, stock_minimo: 1, activo: true },
  { producto_id: 10, uuid: 'b969e7dc-16c5-42bd-a9eb-b5a29417a075', codigo: 'E0001', nombre: 'Laptop Lenovo IdeaPad 1', categoria_producto_id: 3, marca_id: 4, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: 54000, stock_minimo: 1, activo: true },
  { producto_id: 11, uuid: '38aa9ad5-f990-4a03-b8b7-89f97ee8b1e9', codigo: 'E0002', nombre: 'Computadora de escritorio Core i5', categoria_producto_id: 3, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: 92000, stock_minimo: 1, activo: true },
  { producto_id: 12, uuid: '73584b2c-3c43-4f82-a9f7-576d2f0a713f', codigo: 'E0003', nombre: 'Impresora Epson L3250', categoria_producto_id: 3, marca_id: 2, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: 27500, stock_minimo: 2, activo: true },
  { producto_id: 13, uuid: 'd9e7cd5c-b9af-48ff-9b3d-05bd3e9c5abd', codigo: 'S0001', nombre: 'Diagnóstico', categoria_producto_id: 4, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: null, stock_minimo: 0, activo: true },
  { producto_id: 14, uuid: 'a78b963e-e0d3-4623-9dee-0862f6dc1559', codigo: 'S0002', nombre: 'Mantenimiento de impresora', categoria_producto_id: 4, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: null, stock_minimo: 0, activo: true },
  { producto_id: 15, uuid: 'c2a0225b-fbf8-439c-a607-48d6d5293c11', codigo: 'S0003', nombre: 'Cambio de teclado', categoria_producto_id: 4, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: null, stock_minimo: 0, activo: true },
  { producto_id: 16, uuid: 'ad2d1904-7a7e-42bd-a997-369f42b70a33', codigo: 'S0004', nombre: 'Cambio de pantalla', categoria_producto_id: 4, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: null, stock_minimo: 0, activo: true },
  { producto_id: 17, uuid: '27bb231b-195d-4e3c-be05-274a10169128', codigo: 'S0005', nombre: 'Reparación de consola', categoria_producto_id: 4, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: null, stock_minimo: 0, activo: true },
  { producto_id: 18, uuid: '5b0e8a3d-6c1f-4e27-9d84-2f7a91c3be56', codigo: 'S0006', nombre: 'Reparación de equipo', categoria_producto_id: 4, marca_id: null, tipo_iva_id: 1, calidad_repuesto: null, precio_compra: null, stock_minimo: 0, activo: true }
];

// Sin fila para una tarifa, se usa la de Público
export const preciosproducto = [
  { producto_id: 1, tarifa_id: 1, precio: 3500 },
  { producto_id: 1, tarifa_id: 2, precio: 3000 },
  { producto_id: 1, tarifa_id: 3, precio: 2800 },
  { producto_id: 2, tarifa_id: 1, precio: 1500 },
  { producto_id: 2, tarifa_id: 2, precio: 1300 },
  { producto_id: 2, tarifa_id: 3, precio: 1200 },
  { producto_id: 3, tarifa_id: 1, precio: 1800 },
  { producto_id: 3, tarifa_id: 2, precio: 1600 },
  { producto_id: 3, tarifa_id: 3, precio: 1500 },
  { producto_id: 4, tarifa_id: 1, precio: 1200 },
  { producto_id: 4, tarifa_id: 2, precio: 1000 },
  { producto_id: 4, tarifa_id: 3, precio: 900 },
  { producto_id: 5, tarifa_id: 1, precio: 450 },
  { producto_id: 6, tarifa_id: 1, precio: 7000 },
  { producto_id: 6, tarifa_id: 2, precio: 6000 },
  { producto_id: 7, tarifa_id: 1, precio: 11000 },
  { producto_id: 7, tarifa_id: 2, precio: 9500 },
  { producto_id: 8, tarifa_id: 1, precio: 8900 },
  { producto_id: 9, tarifa_id: 1, precio: 13000 },
  { producto_id: 9, tarifa_id: 2, precio: 11500 },
  { producto_id: 10, tarifa_id: 1, precio: 68000 },
  { producto_id: 10, tarifa_id: 2, precio: 66000 },
  { producto_id: 10, tarifa_id: 3, precio: 65000 },
  { producto_id: 11, tarifa_id: 1, precio: 125000 },
  { producto_id: 11, tarifa_id: 2, precio: 120000 },
  { producto_id: 11, tarifa_id: 3, precio: 115000 },
  { producto_id: 12, tarifa_id: 1, precio: 36900 },
  { producto_id: 12, tarifa_id: 2, precio: 35500 },
  { producto_id: 12, tarifa_id: 3, precio: 34450 },
  { producto_id: 13, tarifa_id: 1, precio: 1000 },
  { producto_id: 14, tarifa_id: 1, precio: 2500 },
  { producto_id: 15, tarifa_id: 1, precio: 2500 },
  { producto_id: 16, tarifa_id: 1, precio: 3500 },
  { producto_id: 17, tarifa_id: 1, precio: 4500 },
  { producto_id: 18, tarifa_id: 1, precio: 3000 }
];

// El stock de un producto son sus entradas menos sus salidas. Un servicio no tiene movimientos
export const movimientosinventario = leerGuardado('productos').movimientosinventario ?? [
  { movimiento_inventario_id: 1, producto_id: 1, tipo: 'entrada', motivo: 'inicial', cantidad: 10, costo_unitario: 2000, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 2, producto_id: 2, tipo: 'entrada', motivo: 'inicial', cantidad: 20, costo_unitario: 800, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 3, producto_id: 3, tipo: 'entrada', motivo: 'inicial', cantidad: 12, costo_unitario: 1000, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 4, producto_id: 4, tipo: 'entrada', motivo: 'inicial', cantidad: 8, costo_unitario: 650, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 5, producto_id: 5, tipo: 'entrada', motivo: 'inicial', cantidad: 15, costo_unitario: 350, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 6, producto_id: 6, tipo: 'entrada', motivo: 'inicial', cantidad: 4, costo_unitario: 4000, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 7, producto_id: 7, tipo: 'entrada', motivo: 'inicial', cantidad: 3, costo_unitario: 7500, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 8, producto_id: 8, tipo: 'entrada', motivo: 'inicial', cantidad: 2, costo_unitario: null, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 9, producto_id: 9, tipo: 'entrada', motivo: 'inicial', cantidad: 1, costo_unitario: 9000, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 10, producto_id: 10, tipo: 'entrada', motivo: 'inicial', cantidad: 3, costo_unitario: 54000, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 11, producto_id: 11, tipo: 'entrada', motivo: 'inicial', cantidad: 4, costo_unitario: 92000, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 12, producto_id: 12, tipo: 'entrada', motivo: 'inicial', cantidad: 5, costo_unitario: 27500, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(30, '08:00'), usuario_id: 1 },
  { movimiento_inventario_id: 13, producto_id: 3, tipo: 'salida', motivo: 'venta', cantidad: 4, costo_unitario: null, factura_id: 1, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(2, '10:20'), usuario_id: 1 },
  { movimiento_inventario_id: 14, producto_id: 2, tipo: 'salida', motivo: 'venta', cantidad: 4, costo_unitario: null, factura_id: 1, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(2, '10:20'), usuario_id: 1 },
  { movimiento_inventario_id: 15, producto_id: 4, tipo: 'salida', motivo: 'venta', cantidad: 4, costo_unitario: null, factura_id: 1, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(2, '10:20'), usuario_id: 1 },
  { movimiento_inventario_id: 16, producto_id: 6, tipo: 'salida', motivo: 'venta', cantidad: 1, costo_unitario: null, factura_id: 2, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(2, '12:45'), usuario_id: 1 },
  { movimiento_inventario_id: 17, producto_id: 8, tipo: 'salida', motivo: 'venta', cantidad: 1, costo_unitario: null, factura_id: 3, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(1, '11:15'), usuario_id: 1 },
  { movimiento_inventario_id: 18, producto_id: 9, tipo: 'salida', motivo: 'venta', cantidad: 1, costo_unitario: null, factura_id: 3, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(1, '11:15'), usuario_id: 1 },
  { movimiento_inventario_id: 19, producto_id: 2, tipo: 'salida', motivo: 'venta', cantidad: 2, costo_unitario: null, factura_id: 4, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(1, '16:20'), usuario_id: 1 },
  { movimiento_inventario_id: 20, producto_id: 2, tipo: 'entrada', motivo: 'anulacion', cantidad: 2, costo_unitario: null, factura_id: 4, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(1, '16:35'), usuario_id: 1 },
  { movimiento_inventario_id: 21, producto_id: 1, tipo: 'salida', motivo: 'venta', cantidad: 1, costo_unitario: null, factura_id: 5, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(0, '08:10'), usuario_id: 1 },
  { movimiento_inventario_id: 22, producto_id: 7, tipo: 'salida', motivo: 'venta', cantidad: 1, costo_unitario: null, factura_id: 6, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(0, '08:25'), usuario_id: 1 },
  { movimiento_inventario_id: 23, producto_id: 10, tipo: 'salida', motivo: 'venta', cantidad: 1, costo_unitario: null, factura_id: 7, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(0, '08:55'), usuario_id: 1 },
  { movimiento_inventario_id: 24, producto_id: 11, tipo: 'salida', motivo: 'venta', cantidad: 2, costo_unitario: null, factura_id: 8, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(0, '09:10'), usuario_id: 1 },
  { movimiento_inventario_id: 25, producto_id: 12, tipo: 'salida', motivo: 'venta', cantidad: 1, costo_unitario: null, factura_id: 10, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(0, '09:35'), usuario_id: 1 },
  { movimiento_inventario_id: 26, producto_id: 1, tipo: 'salida', motivo: 'venta', cantidad: 2, costo_unitario: null, factura_id: 11, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(0, '09:50'), usuario_id: 1 },
  { movimiento_inventario_id: 27, producto_id: 5, tipo: 'salida', motivo: 'venta', cantidad: 3, costo_unitario: null, factura_id: 11, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: hace(0, '09:50'), usuario_id: 1 }
];

// ---------- Cambios ----------
export function agregarMovimientoInventario({ producto_id, tipo, motivo, cantidad, factura_id, usuario_id }) {
  movimientosinventario.push({ movimiento_inventario_id: siguienteId(movimientosinventario, 'movimiento_inventario_id'), producto_id, tipo, motivo, cantidad, costo_unitario: null, factura_id, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: ahora(), usuario_id });
  guardar('productos', { movimientosinventario });
}
