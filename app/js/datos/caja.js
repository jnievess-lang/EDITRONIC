// Editronic · Caja de ejemplo

import { ahora, hace } from './fechas.js';
import { nuevoUuid, siguienteId } from './identificadores.js';

// Lo que se registra dura hasta cerrar la pestaña, para verlo también en las otras pantallas
const guardado = JSON.parse(globalThis.sessionStorage?.getItem('caja') ?? '{}');

// Montos en centavos para evitar errores con decimales. La caja está abierta si una sesión no tiene fecha de cierre.
export const sesionescaja = guardado.sesionescaja ?? [
  { sesion_caja_id: 1, uuid: 'c0a1f7de-52b3-4d18-9e64-1f8b7a3c2d01', usuario_apertura_id: 1, fecha_apertura: hace(2, '08:00'), base_inicial: 20000, usuario_cierre_id: 1, fecha_cierre: hace(2, '18:30'), monto_contado_cierre: 35500 },
  { sesion_caja_id: 2, uuid: '2e9b64c3-8f07-4a5d-b1c2-6d3e5f9a7b02', usuario_apertura_id: 1, fecha_apertura: hace(1, '08:05'), base_inicial: 20000, usuario_cierre_id: 1, fecha_cierre: hace(1, '18:10'), monto_contado_cierre: 42150 },
  { sesion_caja_id: 3, uuid: '7b3dd70c-05a8-4a8a-8f94-3c58450feed3', usuario_apertura_id: 1, fecha_apertura: hace(0, '08:00'), base_inicial: 20000, usuario_cierre_id: null, fecha_cierre: null, monto_contado_cierre: null }
];

export const movimientoscaja = guardado.movimientoscaja ?? [
  { movimiento_caja_id: 1, sesion_caja_id: 1, tipo: 'ingreso', metodo_pago_id: 1, monto: 18000, concepto: 'Venta de accesorios', factura_id: null, compra_id: null, fecha_hora: hace(2, '10:20'), usuario_id: 1 },
  { movimiento_caja_id: 2, sesion_caja_id: 1, tipo: 'ingreso', metodo_pago_id: 2, monto: 9500, concepto: 'Cambio de teclado', factura_id: null, compra_id: null, fecha_hora: hace(2, '12:45'), usuario_id: 1 },
  { movimiento_caja_id: 3, sesion_caja_id: 1, tipo: 'egreso', metodo_pago_id: 1, monto: 2500, concepto: 'Envío de repuestos', factura_id: null, compra_id: null, fecha_hora: hace(2, '16:00'), usuario_id: 1 },
  { movimiento_caja_id: 4, sesion_caja_id: 2, tipo: 'ingreso', metodo_pago_id: 1, monto: 26400, concepto: 'Reparación de consola', factura_id: null, compra_id: null, fecha_hora: hace(1, '11:15'), usuario_id: 1 },
  { movimiento_caja_id: 5, sesion_caja_id: 2, tipo: 'egreso', metodo_pago_id: 1, monto: 4000, concepto: 'Compra de repuestos', factura_id: null, compra_id: null, fecha_hora: hace(1, '15:30'), usuario_id: 1 },
  { movimiento_caja_id: 6, sesion_caja_id: 3, tipo: 'ingreso', metodo_pago_id: 1, monto: 3500, concepto: 'Venta de cargador para laptop', factura_id: null, compra_id: null, fecha_hora: hace(0, '08:10'), usuario_id: 1 },
  { movimiento_caja_id: 7, sesion_caja_id: 3, tipo: 'ingreso', metodo_pago_id: 2, monto: 14500, concepto: 'Cambio de pantalla', factura_id: null, compra_id: null, fecha_hora: hace(0, '08:25'), usuario_id: 1 },
  { movimiento_caja_id: 8, sesion_caja_id: 3, tipo: 'egreso', metodo_pago_id: 1, monto: 20500, concepto: 'Compra de repuestos', factura_id: null, compra_id: null, fecha_hora: hace(0, '08:40'), usuario_id: 1 },
  { movimiento_caja_id: 9, sesion_caja_id: 3, tipo: 'ingreso', metodo_pago_id: 3, monto: 68000, concepto: 'Venta de laptop', factura_id: null, compra_id: null, fecha_hora: hace(0, '08:55'), usuario_id: 1 },
  { movimiento_caja_id: 10, sesion_caja_id: 3, tipo: 'ingreso', metodo_pago_id: 2, monto: 212000, concepto: 'Venta de computadoras', factura_id: null, compra_id: null, fecha_hora: hace(0, '09:10'), usuario_id: 1 },
  { movimiento_caja_id: 11, sesion_caja_id: 3, tipo: 'ingreso', metodo_pago_id: 1, monto: 2500, concepto: 'Mantenimiento de impresora', factura_id: null, compra_id: null, fecha_hora: hace(0, '09:20'), usuario_id: 1 },
  { movimiento_caja_id: 12, sesion_caja_id: 3, tipo: 'ingreso', metodo_pago_id: 1, monto: 34450, concepto: 'Venta de impresora', factura_id: null, compra_id: null, fecha_hora: hace(0, '09:35'), usuario_id: 1 }
];

const guardar = () => sessionStorage.setItem('caja', JSON.stringify({ sesionescaja, movimientoscaja }));

// ---------- Cambios ----------
export function abrirCaja({ base_inicial, usuario_id }) {
  sesionescaja.push({ sesion_caja_id: siguienteId(sesionescaja, 'sesion_caja_id'), uuid: nuevoUuid(), usuario_apertura_id: usuario_id, fecha_apertura: ahora(), base_inicial, usuario_cierre_id: null, fecha_cierre: null, monto_contado_cierre: null });
  guardar();
}

export function cerrarCaja(sesion, { monto_contado_cierre, usuario_id }) {
  Object.assign(sesion, { usuario_cierre_id: usuario_id, fecha_cierre: ahora(), monto_contado_cierre });
  guardar();
}

export function agregarMovimiento({ sesion_caja_id, tipo, metodo_pago_id, monto, concepto, usuario_id }) {
  movimientoscaja.push({ movimiento_caja_id: siguienteId(movimientoscaja, 'movimiento_caja_id'), sesion_caja_id, tipo, metodo_pago_id, monto, concepto, factura_id: null, compra_id: null, fecha_hora: ahora(), usuario_id });
  guardar();
}
