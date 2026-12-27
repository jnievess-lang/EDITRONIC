// Editronic · Venta en curso

import { guardar, leerGuardado } from './guardado.js';

// Se guarda para no perderla al ir a registrar un cliente o a abrir la caja
export const elegidos = leerGuardado('ventas').elegidos ?? [];

const guardarVenta = () => guardar('ventas', { elegidos });

// ---------- Cambios ----------
export function editarCantidad(producto_id, cantidad) {
  const elegido = elegidos.find(e => e.producto_id === producto_id);
  if (!elegido) elegidos.push({ producto_id, cantidad });
  else if (cantidad) elegido.cantidad = cantidad;
  else elegidos.splice(elegidos.indexOf(elegido), 1);
  guardarVenta();
}

export function cerrarVenta() {
  elegidos.length = 0;
  guardarVenta();
}

// Empieza de nuevo: lo que quedó de otro cliente no se cobra junto con la orden
export function abrirVenta(elegido) {
  cerrarVenta();
  elegidos.push(elegido);
  guardarVenta();
}
