// Editronic · Equipos y órdenes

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

export function listarOrdenes({ ordenesreparacion, historialestadosorden, estadosorden, equipos, tiposequipo, marcas, clientes }) {
  const inicial = { estado_orden_id: estadosorden.find(e => e.codigo === 'recibido').estado_orden_id, fecha_hora: '' };
  return ordenesreparacion.map(o => {
    const equipo = equipos.find(e => e.equipo_id === o.equipo_id);
    const tipo = tiposequipo.find(t => t.tipo_equipo_id === equipo.tipo_equipo_id);
    const marca = marcas.find(m => m.marca_id === equipo.marca_id);
    const ultimo = historialestadosorden
      .filter(h => h.orden_reparacion_id === o.orden_reparacion_id)
      .reduce((a, b) => b.fecha_hora >= a.fecha_hora ? b : a, inicial);
    const estado = estadosorden.find(e => e.estado_orden_id === ultimo.estado_orden_id);
    return {
      numero: o.numero,
      cliente: clientes.find(c => c.cliente_id === o.cliente_id).razon_social,
      equipo: [tipo.nombre, marca?.nombre, equipo.modelo].filter(Boolean).join(' '),
      dano: o.dano_reportado,
      fecha_ingreso: o.fecha_ingreso,
      estado: estado.nombre,
      grupo: grupos[estado.codigo]
    };
  }).sort((a, b) => b.fecha_ingreso.localeCompare(a.fecha_ingreso));
}

export function resumirEquipos(ordenes) {
  const contar = grupo => ordenes.filter(o => o.grupo === grupo).length;
  const pendientes = contar('pendiente');
  const listos = contar('reparado');
  const entregados = contar('entregado');
  return { registrados: pendientes + listos + entregados, pendientes, listos, entregados };
}

// ---------- Búsqueda ----------
// Sin tildes ni mayúsculas: «cedeno» encuentra a «Cedeño»
const simplificar = texto => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const buscarOrdenes = (ordenes, texto) => ordenes.filter(o =>
  simplificar(`${o.numero} ${o.cliente} ${o.equipo}`).includes(simplificar(texto)));
