// Editronic · Caja

import { leerMonto, sumar } from './calculos.js';

const deSesion = (sesion, movimientos) => movimientos.filter(m => m.sesion_caja_id === sesion.sesion_caja_id);
const conSigno = m => m.tipo === 'ingreso' ? m.monto : -m.monto;
export const neto = movimientos => movimientos.reduce((suma, m) => suma + conSigno(m), 0);

// ---------- Consultas ----------
export const buscarAbierta = sesiones => sesiones.find(s => !s.fecha_cierre);

export function resumirCaja(sesiones, movimientos) {
  const sesion = buscarAbierta(sesiones);
  if (!sesion) return { abierta: false };

  const total = tipo => sumar(deSesion(sesion, movimientos).filter(m => m.tipo === tipo), 'monto');
  const apertura = sesion.base_inicial;
  const ingresos = total('ingreso');
  const egresos = total('egreso');
  return { abierta: true, apertura, ingresos, egresos, saldo: apertura + ingresos - egresos };
}

// Lo que debe haber en billetes y monedas: la base inicial más lo que entró y salió en efectivo
export function efectivoEsperado(sesion, movimientos, metodos) {
  const efectivo = metodos.filter(m => m.es_efectivo).map(m => m.metodo_pago_id);
  return sesion.base_inicial + neto(deSesion(sesion, movimientos).filter(m => efectivo.includes(m.metodo_pago_id)));
}

export const resumirMetodos = (sesion, movimientos, metodos) => [
  { nombre: 'Efectivo', total: efectivoEsperado(sesion, movimientos, metodos) },
  ...metodos.filter(m => !m.es_efectivo).map(m => ({
    nombre: m.nombre,
    total: neto(deSesion(sesion, movimientos).filter(x => x.metodo_pago_id === m.metodo_pago_id))
  }))
];

export function listarMovimientos(sesion, movimientos, metodos) {
  let saldo = sesion.base_inicial;
  return deSesion(sesion, movimientos).map(m => {
    saldo += conSigno(m);
    return { ...m, saldo, metodo: metodos.find(x => x.metodo_pago_id === m.metodo_pago_id).nombre };
  }).reverse();
}

export const listarCierres = (sesiones, movimientos, metodos, usuarios) => sesiones.filter(s => s.fecha_cierre).map(s => {
  const esperado = efectivoEsperado(s, movimientos, metodos);
  return {
    fecha: s.fecha_cierre,
    usuario: usuarios.find(u => u.usuario_id === s.usuario_cierre_id).nombre_completo,
    esperado,
    contado: s.monto_contado_cierre,
    diferencia: s.monto_contado_cierre - esperado
  };
}).reverse();

// ---------- Validación ----------
// Abrir y cerrar admiten 0: puede no haber efectivo
export function revisarMonto(texto) {
  const monto = leerMonto(texto);
  return { monto, error: monto === null ? 'Escribe un monto como 12,50' : '' };
}

export function revisarMontoPositivo(texto) {
  const { monto, error } = revisarMonto(texto);
  return { monto, error: monto === 0 ? 'El monto debe ser mayor que 0' : error };
}

export function revisarMovimiento(datos) {
  const { monto, error } = revisarMontoPositivo(datos.monto);
  const concepto = datos.concepto.trim();
  const errores = {};
  if (error) errores.monto = error;
  if (!concepto) errores.concepto = 'Escribe de qué es el dinero';
  return { monto, concepto, errores };
}
