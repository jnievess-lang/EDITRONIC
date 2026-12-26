// Editronic · Equipos y órdenes de ejemplo

import { estadosorden, tiposequipo } from './catalogos.js';
import { ahora, hace } from './fechas.js';
import { guardar, leerGuardado } from './guardado.js';
import { nuevoUuid, siguienteId } from './identificadores.js';

const guardado = leerGuardado('equipos');

// ---------- Órdenes anteriores ----------
// Relleno de la 1 a la 159: el panel cuenta órdenes de verdad y muestra un taller con uso
const modelos = [
  { tipo_equipo_id: 1, marca_id: 1, modelo: 'ProBook 450', dano: 'Se apaga sola' },
  { tipo_equipo_id: 2, marca_id: 2, modelo: 'L4260', dano: 'No toma el papel' },
  { tipo_equipo_id: 3, marca_id: null, modelo: null, dano: 'Muy lenta' },
  { tipo_equipo_id: 4, marca_id: 5, modelo: '22MK430', dano: 'No da imagen' },
  { tipo_equipo_id: 1, marca_id: 4, modelo: 'ThinkPad E14', dano: 'Cambio de teclado' },
  { tipo_equipo_id: 1, marca_id: 6, modelo: 'Latitude 3420', dano: 'Cambio de batería' }
];

const numeroOrden = id => `OR-${String(id).padStart(6, '0')}`;

const anteriores = Array.from({ length: 159 }, (_, i) => {
  const id = i + 1;
  const { dano, ...modelo } = modelos[id % modelos.length];
  const uuid = `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`;
  const cliente_id = 8 + id % 5;
  const fecha = hace(170 - id, '10:00');
  const registro = (historial_estado_orden_id, estado_orden_id, fecha_hora) =>
    ({ historial_estado_orden_id, orden_reparacion_id: id, estado_orden_id, fecha_hora, usuario_id: 1, observacion: null });

  const historial = [registro(id, 1, fecha)];
  if (id <= 58) historial.push(registro(200 + id, id <= 50 ? 7 : 6, hace(168 - id, '16:00')));
  return {
    equipo: { equipo_id: id, uuid, cliente_id, ...modelo, serie: null, activo: true, fecha_creacion: fecha },
    orden: { orden_reparacion_id: id, uuid, numero: numeroOrden(id), equipo_id: id, cliente_id, tecnico_id: null, dano_reportado: dano, accesorios: null, observaciones: null, diagnostico: null, costo_estimado: null, fecha_ingreso: fecha, fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 },
    historial
  };
});

// ---------- Tablas ----------
export const equipos = guardado.equipos ?? [
  ...anteriores.map(a => a.equipo),
  { equipo_id: 160, uuid: 'fa5446a1-a3d7-491f-9f80-eecdfc449644', cliente_id: 7, tipo_equipo_id: 1, marca_id: 6, modelo: 'Inspiron 15', serie: null, activo: true, fecha_creacion: hace(9, '09:45') },
  { equipo_id: 161, uuid: 'c174ecce-f70d-44a3-95a9-e52c55708dfa', cliente_id: 6, tipo_equipo_id: 4, marca_id: 5, modelo: '24"', serie: null, activo: true, fecha_creacion: hace(6, '16:35') },
  { equipo_id: 162, uuid: '628160ba-10a4-4187-8499-6d7587a57c23', cliente_id: 5, tipo_equipo_id: 1, marca_id: 4, modelo: 'IdeaPad 3', serie: null, activo: true, fecha_creacion: hace(4, '10:00') },
  { equipo_id: 163, uuid: '616b4e04-21bc-4f3d-b941-428712ea4f15', cliente_id: 4, tipo_equipo_id: 1, marca_id: 3, modelo: 'MacBook Air M1', serie: null, activo: true, fecha_creacion: hace(3, '11:25') },
  { equipo_id: 164, uuid: '475d62af-07c9-4f69-8f08-c7a4eaad3122', cliente_id: 3, tipo_equipo_id: 3, marca_id: null, modelo: null, serie: null, activo: true, fecha_creacion: hace(1, '09:10') },
  { equipo_id: 165, uuid: '920ffdc1-9b25-4e63-9f26-9ae1cb1bc57e', cliente_id: 2, tipo_equipo_id: 2, marca_id: 2, modelo: 'L3250', serie: null, activo: true, fecha_creacion: hace(0, '09:00') },
  { equipo_id: 166, uuid: '8c1c82bf-a8fa-4f93-8532-53a751deb547', cliente_id: 1, tipo_equipo_id: 1, marca_id: 1, modelo: '250 G8', serie: null, activo: true, fecha_creacion: hace(0, '10:15') }
];

export const ordenesreparacion = guardado.ordenesreparacion ?? [
  ...anteriores.map(a => a.orden),
  { orden_reparacion_id: 160, uuid: '5abcc270-b80c-4440-8cce-567a7311a27c', numero: 'OR-000160', equipo_id: 160, cliente_id: 7, tecnico_id: null, dano_reportado: 'No carga la batería', accesorios: 'Cargador', observaciones: null, diagnostico: 'Puerto de carga dañado', costo_estimado: 4500, fecha_ingreso: hace(9, '09:45'), fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 },
  { orden_reparacion_id: 161, uuid: '9b73889f-9763-4ff8-99bc-e4c5007ab856', numero: 'OR-000161', equipo_id: 161, cliente_id: 6, tecnico_id: null, dano_reportado: 'Parpadea al encender', accesorios: 'Cable de poder', observaciones: null, diagnostico: 'Fuente interna dañada', costo_estimado: 3500, fecha_ingreso: hace(6, '16:35'), fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 },
  { orden_reparacion_id: 162, uuid: '444c7732-6745-4f33-97d6-68bba4095ca5', numero: 'OR-000162', equipo_id: 162, cliente_id: 5, tecnico_id: null, dano_reportado: 'Cambio de pantalla', accesorios: null, observaciones: null, diagnostico: 'Pantalla rota', costo_estimado: 9000, fecha_ingreso: hace(4, '10:00'), fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 },
  { orden_reparacion_id: 163, uuid: 'c69765ab-62f3-4ab3-bced-c3faffbd38a5', numero: 'OR-000163', equipo_id: 163, cliente_id: 4, tecnico_id: null, dano_reportado: 'Teclado mojado', accesorios: 'Cargador, funda', observaciones: 'Rayón en la tapa', diagnostico: 'Cambiar el teclado', costo_estimado: 18000, fecha_ingreso: hace(3, '11:25'), fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 },
  { orden_reparacion_id: 164, uuid: '9b67c512-0060-45f8-9609-cf0ae16e3698', numero: 'OR-000164', equipo_id: 164, cliente_id: 3, tecnico_id: null, dano_reportado: 'Pantalla azul al iniciar', accesorios: null, observaciones: null, diagnostico: 'Memoria dañada', costo_estimado: 4000, fecha_ingreso: hace(1, '09:10'), fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 },
  { orden_reparacion_id: 165, uuid: '36b5aa02-5f36-44ec-b993-8da245b64817', numero: 'OR-000165', equipo_id: 165, cliente_id: 2, tecnico_id: null, dano_reportado: 'Imprime con líneas y no toma el papel', accesorios: 'Cable USB', observaciones: null, diagnostico: null, costo_estimado: null, fecha_ingreso: hace(0, '09:00'), fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 },
  { orden_reparacion_id: 166, uuid: 'abb294e4-43ed-447c-a2e1-ce39d003fb5c', numero: 'OR-000166', equipo_id: 166, cliente_id: 1, tecnico_id: null, dano_reportado: 'No enciende', accesorios: 'Cargador', observaciones: null, diagnostico: null, costo_estimado: null, fecha_ingreso: hace(0, '10:15'), fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 }
];

// El estado actual de una orden es su último registro
export const historialestadosorden = guardado.historialestadosorden ?? [
  ...anteriores.flatMap(a => a.historial),
  { historial_estado_orden_id: 401, orden_reparacion_id: 160, estado_orden_id: 1, fecha_hora: hace(9, '09:45'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 402, orden_reparacion_id: 160, estado_orden_id: 5, fecha_hora: hace(7, '15:00'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 403, orden_reparacion_id: 161, estado_orden_id: 1, fecha_hora: hace(6, '16:35'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 404, orden_reparacion_id: 162, estado_orden_id: 1, fecha_hora: hace(4, '10:00'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 405, orden_reparacion_id: 161, estado_orden_id: 6, fecha_hora: hace(4, '12:00'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 406, orden_reparacion_id: 163, estado_orden_id: 1, fecha_hora: hace(3, '11:25'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 407, orden_reparacion_id: 162, estado_orden_id: 6, fecha_hora: hace(3, '16:00'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 408, orden_reparacion_id: 163, estado_orden_id: 3, fecha_hora: hace(2, '10:30'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 409, orden_reparacion_id: 162, estado_orden_id: 7, fecha_hora: hace(2, '17:00'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 410, orden_reparacion_id: 164, estado_orden_id: 1, fecha_hora: hace(1, '09:10'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 411, orden_reparacion_id: 164, estado_orden_id: 6, fecha_hora: hace(1, '17:20'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 412, orden_reparacion_id: 165, estado_orden_id: 1, fecha_hora: hace(0, '09:00'), usuario_id: 1, observacion: null },
  { historial_estado_orden_id: 413, orden_reparacion_id: 166, estado_orden_id: 1, fecha_hora: hace(0, '10:15'), usuario_id: 1, observacion: null }
];

const guardarEquipos = () => guardar('equipos', { equipos, ordenesreparacion, historialestadosorden });

// ---------- Cambios ----------
export function agregarEquipo(datos) {
  const equipo = { equipo_id: siguienteId(equipos, 'equipo_id'), uuid: nuevoUuid(), ...datos, activo: true, fecha_creacion: ahora() };
  equipos.push(equipo);
  guardarEquipos();
  return equipo;
}

export function agregarEstado({ orden_reparacion_id, codigo, usuario_id }) {
  const { estado_orden_id } = estadosorden.find(e => e.codigo === codigo);
  historialestadosorden.push({ historial_estado_orden_id: siguienteId(historialestadosorden, 'historial_estado_orden_id'), orden_reparacion_id, estado_orden_id, fecha_hora: ahora(), usuario_id, observacion: null });
  guardarEquipos();
}

export function agregarOrden({ equipo, dano_reportado, accesorios, observaciones, usuario_id }) {
  const orden_reparacion_id = siguienteId(ordenesreparacion, 'orden_reparacion_id');
  const { dias_garantia } = tiposequipo.find(t => t.tipo_equipo_id === equipo.tipo_equipo_id);
  const orden = { orden_reparacion_id, uuid: nuevoUuid(), numero: numeroOrden(orden_reparacion_id), equipo_id: equipo.equipo_id, cliente_id: equipo.cliente_id, tecnico_id: null, dano_reportado, accesorios, observaciones, diagnostico: null, costo_estimado: null, fecha_ingreso: ahora(), fecha_entrega_estimada: null, dias_garantia, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id };
  ordenesreparacion.push(orden);
  agregarEstado({ orden_reparacion_id, codigo: 'recibido', usuario_id });
  return orden;
}

export function editarOrden(orden_reparacion_id, datos) {
  Object.assign(ordenesreparacion.find(o => o.orden_reparacion_id === orden_reparacion_id), datos);
  guardarEquipos();
}
