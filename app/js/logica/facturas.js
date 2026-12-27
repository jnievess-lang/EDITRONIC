// Editronic · Facturas

import { neto, revisarMontoPositivo } from './caja.js';
import { dinero, simplificar } from './calculos.js';
import { valorLinea } from './ventas.js';

const estados = { pagada: 'Pagada', pendiente: 'Con saldo', anulada: 'Anulada' };

const deFactura = (factura, filas) => filas.filter(f => f.factura_id === factura.factura_id);

// ---------- Consultas ----------
export const listarFacturas = (facturas, movimientos) => facturas.map(f => {
  const abonado = neto(deFactura(f, movimientos));
  const saldo = f.fecha_anulacion ? 0 : f.total - abonado;
  const grupo = f.fecha_anulacion ? 'anulada' : saldo > 0 ? 'pendiente' : 'pagada';
  return { ...f, abonado, saldo, grupo, estado: estados[grupo] };
}).sort((a, b) => b.fecha_emision.localeCompare(a.fecha_emision) || b.factura_id - a.factura_id);

export function resumirFacturas(facturas) {
  const contar = grupo => facturas.filter(f => f.grupo === grupo).length;
  return { pagadas: contar('pagada'), pendientes: contar('pendiente'), anuladas: contar('anulada') };
}

export const buscarFacturas = (facturas, texto) => facturas.filter(f =>
  simplificar(`${f.numero} ${f.cliente_razon_social} ${f.cliente_identificacion}`).includes(simplificar(texto)));

export const buscarVigente = (facturas, orden_reparacion_id) => facturas.find(f => f.orden_reparacion_id === orden_reparacion_id && !f.fecha_anulacion);

export const listarDetalle = (factura, detallefactura) => deFactura(factura, detallefactura).map(d => ({ ...d, valor: valorLinea(d) }));

export const listarPagos = (factura, movimientos, metodos) => deFactura(factura, movimientos).map(m => ({
  ...m,
  metodo: metodos.find(x => x.metodo_pago_id === m.metodo_pago_id).nombre
}));

// Se devuelve por el mismo método con que se pagó, para que cada uno cuadre en la caja
export const listarDevoluciones = (factura, movimientos, metodos) => metodos.map(m => ({
  metodo_pago_id: m.metodo_pago_id,
  metodo: m.nombre,
  monto: neto(deFactura(factura, movimientos).filter(x => x.metodo_pago_id === m.metodo_pago_id))
})).filter(d => d.monto > 0);

// ---------- Validación ----------
export function revisarAbono(texto, saldo) {
  const { monto, error } = revisarMontoPositivo(texto);
  return { monto, error: monto > saldo ? `Debe ${dinero(saldo)}. Escribe ese monto o uno menor` : error };
}

export function revisarAnulacion(texto) {
  const motivo_anulacion = texto.trim();
  return { motivo_anulacion, error: motivo_anulacion ? '' : 'Escribe por qué se anula' };
}
