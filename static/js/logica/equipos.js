// Editronic · Equipos y órdenes

import { revisarMonto, revisarMontoPositivo } from './caja.js';
import { opcional, simplificar } from './calculos.js';

// ---------- Órdenes ----------
// El panel une los estados en tres grupos. Abandonado y Anulada quedan fuera
const grupos = {
  recibido: 'pendiente',
  en_diagnostico: 'pendiente',
  esperando_aprobacion: 'pendiente',
  en_reparacion: 'pendiente',
  no_aprobado: 'reparado',
  reparado: 'reparado',
  entregado: 'entregado'
};

const nombreEquipo = (equipo, tiposequipo, marcas) => [
  tiposequipo.find(t => t.tipo_equipo_id === equipo.tipo_equipo_id).nombre,
  marcas.find(m => m.marca_id === equipo.marca_id)?.nombre,
  equipo.modelo
].filter(Boolean).join(' ');

export function listarOrdenes({ ordenesreparacion, historialestadosorden, estadosorden, equipos, tiposequipo, marcas, clientes }) {
  const inicial = { estado_orden_id: estadosorden.find(e => e.codigo === 'recibido').estado_orden_id, fecha_hora: '' };
  const noAprobado = estadosorden.find(e => e.codigo === 'no_aprobado').estado_orden_id;
  return ordenesreparacion.map(o => {
    const equipo = equipos.find(e => e.equipo_id === o.equipo_id);
    const cliente = clientes.find(c => c.cliente_id === o.cliente_id);
    const registros = historialestadosorden.filter(h => h.orden_reparacion_id === o.orden_reparacion_id);
    const ultimo = registros.reduce((a, b) => b.fecha_hora >= a.fecha_hora ? b : a, inicial);
    const estado = estadosorden.find(e => e.estado_orden_id === ultimo.estado_orden_id);
    return {
      ...o,
      cliente: cliente.razon_social,
      telefono: cliente.telefono,
      equipo: nombreEquipo(equipo, tiposequipo, marcas),
      serie: equipo.serie,
      codigo: estado.codigo,
      estado: estado.nombre,
      grupo: grupos[estado.codigo],
      aprobada: !registros.some(h => h.estado_orden_id === noAprobado)
    };
  }).sort((a, b) => b.fecha_ingreso.localeCompare(a.fecha_ingreso) || b.orden_reparacion_id - a.orden_reparacion_id);
}

export function resumirEquipos(ordenes) {
  const contar = grupo => ordenes.filter(o => o.grupo === grupo).length;
  const pendientes = contar('pendiente');
  const listos = contar('reparado');
  const entregados = contar('entregado');
  return { registrados: pendientes + listos + entregados, pendientes, listos, entregados };
}

export const listarHistorial = (orden, historialestadosorden, estadosorden) => historialestadosorden
  .filter(h => h.orden_reparacion_id === orden.orden_reparacion_id)
  .map(h => ({ fecha_hora: h.fecha_hora, estado: estadosorden.find(e => e.estado_orden_id === h.estado_orden_id).nombre }));

// ---------- Estados ----------
// Se puede saltar pasos, pero solo se entrega lo reparado o lo que el cliente no aprobó
const siguientes = {
  recibido: ['en_diagnostico', 'esperando_aprobacion', 'en_reparacion', 'reparado', 'anulada'],
  en_diagnostico: ['esperando_aprobacion', 'en_reparacion', 'reparado', 'anulada'],
  esperando_aprobacion: ['no_aprobado', 'en_reparacion', 'reparado', 'anulada'],
  en_reparacion: ['reparado', 'anulada'],
  no_aprobado: ['entregado', 'abandonado'],
  reparado: ['entregado', 'abandonado']
};

export const listarSiguientes = (codigo, estadosorden) => estadosorden.filter(e => siguientes[codigo]?.includes(e.codigo));

// ---------- Cobro ----------
// Una orden terminada se cobra una vez. Ya entregada, su costo no se puede cambiar: sin él no hay qué cobrar
export const porCobrar = ({ grupo, aprobada, costo_estimado }, factura) => !factura
  && (grupo === 'reparado' || grupo === 'entregado' && (!aprobada || costo_estimado > 0));

// Quien no aprobó la reparación paga solo el diagnóstico
export function cobroOrden({ orden_reparacion_id, aprobada, costo_estimado }, productos) {
  const { producto_id } = productos.find(p => p.codigo === (aprobada ? 'S0006' : 'S0001'));
  return { producto_id, cantidad: 1, precio: aprobada ? costo_estimado : null, orden_reparacion_id };
}

// ---------- Equipos ----------
// Los del cliente que pueden volver a entrar: uno que sigue en el taller no se registra otra vez
export function listarEquipos(cliente_id, ordenes, { equipos, tiposequipo, marcas }) {
  const enTaller = ordenes.filter(o => ['pendiente', 'reparado'].includes(o.grupo)).map(o => o.equipo_id);
  return equipos
    .filter(e => e.activo && e.cliente_id === cliente_id && !enTaller.includes(e.equipo_id))
    .map(e => ({ equipo_id: e.equipo_id, nombre: [nombreEquipo(e, tiposequipo, marcas), e.serie].filter(Boolean).join(' · ') }))
    .reverse();
}

// ---------- Validación ----------
export function revisarIngreso(datos) {
  const errores = {};
  if (!datos.cliente_id) errores.cliente = 'Busca y elige un cliente';
  if (!datos.dano_reportado.trim()) errores.dano = 'Escribe la falla que indica el cliente';
  return {
    equipo: {
      cliente_id: Number(datos.cliente_id),
      tipo_equipo_id: Number(datos.tipo_equipo_id),
      marca_id: Number(datos.marca_id) || null,
      modelo: opcional(datos.modelo),
      serie: opcional(datos.serie)
    },
    orden: {
      dano_reportado: datos.dano_reportado.trim(),
      accesorios: opcional(datos.accesorios),
      observaciones: opcional(datos.observaciones)
    },
    errores
  };
}

function revisarCosto(costo, obligatorio) {
  if (obligatorio) return revisarMontoPositivo(costo);
  return opcional(costo) ? revisarMonto(costo) : { monto: null, error: '' };
}

// Sin aprobación del cliente no hay reparación, y tampoco garantía
export function revisarAvance({ codigo, diagnostico, costo, cobrar }, orden) {
  const { monto, error } = revisarCosto(costo, cobrar && orden.aprobada);
  return {
    orden: {
      diagnostico: opcional(diagnostico),
      costo_estimado: monto,
      dias_garantia: codigo === 'no_aprobado' ? 0 : orden.dias_garantia
    },
    errores: { costo: error }
  };
}

// ---------- Búsqueda ----------
export const buscarOrdenes = (ordenes, texto) => ordenes.filter(o =>
  simplificar(`${o.numero} ${o.cliente} ${o.equipo}`).includes(simplificar(texto)));
