// Editronic · Facturas de ejemplo

import { categoriasproducto } from './catalogos.js';
import { ahora, hace } from './fechas.js';
import { guardar, leerGuardado } from './guardado.js';
import { nuevoUuid, numeroDocumento, siguienteId } from './identificadores.js';
import { agregarMovimientoInventario, movimientosinventario, productos } from './productos.js';

const guardado = leerGuardado('facturas');

// Lo pagado no va aquí: son los movimientos de caja con su factura_id
export const facturas = guardado.facturas ?? [
  { factura_id: 1, uuid: '001d004e-2950-4a35-8ed2-c1ca9467732e', numero: 'FAC-000001', cliente_id: 9, cliente_identificacion: '0000000009001', cliente_razon_social: 'Farmacia Luna Nueva', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(2, '10:20'), subtotal_sin_iva: 15652, total_descuento: 0, total_iva: 2348, total: 18000, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 2, uuid: 'cb0dfa8a-d47b-455e-a0b0-737d3e45dc44', numero: 'FAC-000002', cliente_id: 4, cliente_identificacion: '0000000004', cliente_razon_social: 'Lucía Zambrano', cliente_direccion: null, orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(2, '12:45'), subtotal_sin_iva: 8261, total_descuento: 0, total_iva: 1239, total: 9500, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 3, uuid: '1e976389-6e49-4e99-83e0-2310808bc204', numero: 'FAC-000003', cliente_id: 7, cliente_identificacion: '0000000007', cliente_razon_social: 'Pedro Alcívar', cliente_direccion: null, orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(1, '11:15'), subtotal_sin_iva: 22956, total_descuento: 0, total_iva: 3444, total: 26400, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 4, uuid: '8e04549f-7809-47f9-a077-cad9b2cc9cf8', numero: 'FAC-000004', cliente_id: 6, cliente_identificacion: '0000000006', cliente_razon_social: 'María Zambrano', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(1, '16:20'), subtotal_sin_iva: 2609, total_descuento: 0, total_iva: 391, total: 3000, fecha_anulacion: hace(1, '16:35'), motivo_anulacion: 'Se facturó al cliente equivocado', usuario_anulacion_id: 1, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 5, uuid: 'd20ce7cd-dec1-46f6-b07b-861a0f20969f', numero: 'FAC-000005', cliente_id: 13, cliente_identificacion: '9999999999999', cliente_razon_social: 'Consumidor final', cliente_direccion: null, orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(0, '08:10'), subtotal_sin_iva: 3043, total_descuento: 0, total_iva: 457, total: 3500, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 6, uuid: '46aa94f1-6c3e-476f-9f59-c6d04b0d55cb', numero: 'FAC-000006', cliente_id: 11, cliente_identificacion: '0000000011001', cliente_razon_social: 'Papelería El Lápiz Rojo', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(0, '08:25'), subtotal_sin_iva: 12608, total_descuento: 0, total_iva: 1892, total: 14500, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 7, uuid: '5dbe1c3e-5ad9-40f9-a8c5-19fc7fc0fcde', numero: 'FAC-000007', cliente_id: 10, cliente_identificacion: '0000000010001', cliente_razon_social: 'Hotel Brisa Azul', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(0, '08:55'), subtotal_sin_iva: 59130, total_descuento: 0, total_iva: 8870, total: 68000, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 8, uuid: '645aa9e3-abb4-4a01-8f94-aa5da1a68f5b', numero: 'FAC-000008', cliente_id: 12, cliente_identificacion: '0000000012001', cliente_razon_social: 'Cooperativa Horizonte', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(0, '09:10'), subtotal_sin_iva: 200000, total_descuento: 0, total_iva: 30000, total: 230000, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 9, uuid: '870724fc-624d-4719-af4d-38ab58f13c09', numero: 'FAC-000009', cliente_id: 8, cliente_identificacion: '0000000008001', cliente_razon_social: 'Escuela Los Girasoles', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(0, '09:20'), subtotal_sin_iva: 2174, total_descuento: 0, total_iva: 326, total: 2500, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 10, uuid: '286dcf3e-5e21-4794-9d5e-b9d893b53290', numero: 'FAC-000010', cliente_id: 3, cliente_identificacion: '0000000003001', cliente_razon_social: 'Comercial Quevedo', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(0, '09:35'), subtotal_sin_iva: 29957, total_descuento: 0, total_iva: 4493, total: 34450, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 },
  { factura_id: 11, uuid: '821db323-1c1e-4c12-82db-98ea9c2efb9b', numero: 'FAC-000011', cliente_id: 5, cliente_identificacion: '0000000005', cliente_razon_social: 'Andrés Vera', cliente_direccion: 'Quevedo', orden_reparacion_id: null, proforma_id: null, fecha_emision: hace(0, '09:50'), subtotal_sin_iva: 6567, total_descuento: 0, total_iva: 783, total: 7350, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 }
];

export const detallefactura = guardado.detallefactura ?? [
  { detalle_factura_id: 1, factura_id: 1, producto_id: 3, tarifa_id: 1, descripcion: 'Teclado USB', cantidad: 4, precio_unitario: 1800, descuento: 0, porcentaje_iva: 15, costo_unitario: 1000 },
  { detalle_factura_id: 2, factura_id: 1, producto_id: 2, tarifa_id: 1, descripcion: 'Mouse inalámbrico', cantidad: 4, precio_unitario: 1500, descuento: 0, porcentaje_iva: 15, costo_unitario: 800 },
  { detalle_factura_id: 3, factura_id: 1, producto_id: 4, tarifa_id: 1, descripcion: 'Memoria USB 64 GB', cantidad: 4, precio_unitario: 1200, descuento: 0, porcentaje_iva: 15, costo_unitario: 650 },
  { detalle_factura_id: 4, factura_id: 2, producto_id: 15, tarifa_id: 1, descripcion: 'Cambio de teclado', cantidad: 1, precio_unitario: 2500, descuento: 0, porcentaje_iva: 15, costo_unitario: null },
  { detalle_factura_id: 5, factura_id: 2, producto_id: 6, tarifa_id: 1, descripcion: 'Teclado para laptop', cantidad: 1, precio_unitario: 7000, descuento: 0, porcentaje_iva: 15, costo_unitario: 4000 },
  { detalle_factura_id: 6, factura_id: 3, producto_id: 17, tarifa_id: 1, descripcion: 'Reparación de consola', cantidad: 1, precio_unitario: 4500, descuento: 0, porcentaje_iva: 15, costo_unitario: null },
  { detalle_factura_id: 7, factura_id: 3, producto_id: 8, tarifa_id: 1, descripcion: 'Fuente para consola', cantidad: 1, precio_unitario: 8900, descuento: 0, porcentaje_iva: 15, costo_unitario: null },
  { detalle_factura_id: 8, factura_id: 3, producto_id: 9, tarifa_id: 1, descripcion: 'Lector para consola', cantidad: 1, precio_unitario: 13000, descuento: 0, porcentaje_iva: 15, costo_unitario: 9000 },
  { detalle_factura_id: 9, factura_id: 4, producto_id: 2, tarifa_id: 1, descripcion: 'Mouse inalámbrico', cantidad: 2, precio_unitario: 1500, descuento: 0, porcentaje_iva: 15, costo_unitario: 800 },
  { detalle_factura_id: 10, factura_id: 5, producto_id: 1, tarifa_id: 1, descripcion: 'Cargador para laptop', cantidad: 1, precio_unitario: 3500, descuento: 0, porcentaje_iva: 15, costo_unitario: 2000 },
  { detalle_factura_id: 11, factura_id: 6, producto_id: 16, tarifa_id: 1, descripcion: 'Cambio de pantalla', cantidad: 1, precio_unitario: 3500, descuento: 0, porcentaje_iva: 15, costo_unitario: null },
  { detalle_factura_id: 12, factura_id: 6, producto_id: 7, tarifa_id: 1, descripcion: 'Pantalla para laptop de 15,6"', cantidad: 1, precio_unitario: 11000, descuento: 0, porcentaje_iva: 15, costo_unitario: 7500 },
  { detalle_factura_id: 13, factura_id: 7, producto_id: 10, tarifa_id: 1, descripcion: 'Laptop Lenovo IdeaPad 1', cantidad: 1, precio_unitario: 68000, descuento: 0, porcentaje_iva: 15, costo_unitario: 54000 },
  { detalle_factura_id: 14, factura_id: 8, producto_id: 11, tarifa_id: 3, descripcion: 'Computadora de escritorio Core i5', cantidad: 2, precio_unitario: 115000, descuento: 0, porcentaje_iva: 15, costo_unitario: 92000 },
  { detalle_factura_id: 15, factura_id: 9, producto_id: 14, tarifa_id: 1, descripcion: 'Mantenimiento de impresora', cantidad: 1, precio_unitario: 2500, descuento: 0, porcentaje_iva: 15, costo_unitario: null },
  { detalle_factura_id: 16, factura_id: 10, producto_id: 12, tarifa_id: 3, descripcion: 'Impresora Epson L3250', cantidad: 1, precio_unitario: 34450, descuento: 0, porcentaje_iva: 15, costo_unitario: 27500 },
  { detalle_factura_id: 17, factura_id: 11, producto_id: 1, tarifa_id: 2, descripcion: 'Cargador para laptop', cantidad: 2, precio_unitario: 3000, descuento: 0, porcentaje_iva: 15, costo_unitario: 2000 },
  { detalle_factura_id: 18, factura_id: 11, producto_id: 5, tarifa_id: 1, descripcion: 'Resma de papel A4', cantidad: 3, precio_unitario: 450, descuento: 0, porcentaje_iva: 0, costo_unitario: 350 }
];

const guardarFacturas = () => guardar('facturas', { facturas, detallefactura });

const esServicio = producto_id => {
  const { categoria_producto_id } = productos.find(p => p.producto_id === producto_id);
  return categoriasproducto.find(c => c.categoria_producto_id === categoria_producto_id).es_servicio;
};

// ---------- Cambios ----------
export function agregarFactura({ cliente, lineas, totales, orden_reparacion_id = null, usuario_id }) {
  const factura_id = siguienteId(facturas, 'factura_id');
  const factura = { factura_id, uuid: nuevoUuid(), numero: numeroDocumento('FAC-', factura_id), cliente_id: cliente.cliente_id, cliente_identificacion: cliente.identificacion, cliente_razon_social: cliente.razon_social, cliente_direccion: cliente.direccion, orden_reparacion_id, proforma_id: null, fecha_emision: ahora(), ...totales, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id };
  facturas.push(factura);
  lineas.forEach(linea => detallefactura.push({ detalle_factura_id: siguienteId(detallefactura, 'detalle_factura_id'), factura_id, ...linea }));
  guardarFacturas();
  lineas.filter(l => !esServicio(l.producto_id)).forEach(({ producto_id, cantidad }) =>
    agregarMovimientoInventario({ producto_id, tipo: 'salida', motivo: 'venta', cantidad, factura_id, usuario_id }));
  return factura;
}

export function anularFactura(factura, { motivo_anulacion, usuario_id }) {
  const { factura_id } = factura;
  Object.assign(factura, { fecha_anulacion: ahora(), motivo_anulacion, usuario_anulacion_id: usuario_id });
  guardarFacturas();
  movimientosinventario.filter(m => m.factura_id === factura_id && m.motivo === 'venta').forEach(({ producto_id, cantidad }) =>
    agregarMovimientoInventario({ producto_id, tipo: 'entrada', motivo: 'anulacion', cantidad, factura_id, usuario_id }));
}
