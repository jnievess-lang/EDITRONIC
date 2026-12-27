// Editronic · Catálogos de ejemplo

export const tiposidentificacion = [
  { tipo_identificacion_id: 1, codigo: 'cedula', nombre: 'Cédula', codigo_sri: null, activo: true },
  { tipo_identificacion_id: 2, codigo: 'ruc', nombre: 'RUC', codigo_sri: null, activo: true },
  { tipo_identificacion_id: 3, codigo: 'pasaporte', nombre: 'Pasaporte', codigo_sri: null, activo: true },
  { tipo_identificacion_id: 4, codigo: 'consumidor_final', nombre: 'Consumidor final', codigo_sri: null, activo: true }
];

export const tiposiva = [
  { tipo_iva_id: 1, nombre: 'IVA 15 %', porcentaje: 15, codigo_sri: null, activo: true },
  { tipo_iva_id: 2, nombre: 'IVA 0 %', porcentaje: 0, codigo_sri: null, activo: true }
];

export const metodospago = [
  { metodo_pago_id: 1, nombre: 'Efectivo', es_efectivo: true, activo: true },
  { metodo_pago_id: 2, nombre: 'Transferencia', es_efectivo: false, activo: true },
  { metodo_pago_id: 3, nombre: 'Tarjeta', es_efectivo: false, activo: true }
];

export const tarifas = [
  { tarifa_id: 1, nombre: 'Público', es_predeterminada: true, activo: true },
  { tarifa_id: 2, nombre: 'Técnico', es_predeterminada: false, activo: true },
  { tarifa_id: 3, nombre: 'Mayorista', es_predeterminada: false, activo: true }
];

export const marcas = [
  { marca_id: 1, nombre: 'HP', activo: true },
  { marca_id: 2, nombre: 'Epson', activo: true },
  { marca_id: 3, nombre: 'Apple', activo: true },
  { marca_id: 4, nombre: 'Lenovo', activo: true },
  { marca_id: 5, nombre: 'LG', activo: true },
  { marca_id: 6, nombre: 'Dell', activo: true }
];

export const categoriasproducto = [
  { categoria_producto_id: 1, nombre: 'Accesorio', es_servicio: false, activo: true },
  { categoria_producto_id: 2, nombre: 'Repuesto', es_servicio: false, activo: true },
  { categoria_producto_id: 3, nombre: 'Equipo', es_servicio: false, activo: true },
  { categoria_producto_id: 4, nombre: 'Servicio', es_servicio: true, activo: true }
];

export const tiposequipo = [
  { tipo_equipo_id: 1, nombre: 'Laptop', dias_garantia: 90, activo: true },
  { tipo_equipo_id: 2, nombre: 'Impresora', dias_garantia: 90, activo: true },
  { tipo_equipo_id: 3, nombre: 'PC de escritorio', dias_garantia: 90, activo: true },
  { tipo_equipo_id: 4, nombre: 'Monitor', dias_garantia: 90, activo: true }
];

export const estadosorden = [
  { estado_orden_id: 1, codigo: 'recibido', nombre: 'Recibido', orden: 1, es_final: false, inicia_garantia: false },
  { estado_orden_id: 2, codigo: 'en_diagnostico', nombre: 'En diagnóstico', orden: 2, es_final: false, inicia_garantia: false },
  { estado_orden_id: 3, codigo: 'esperando_aprobacion', nombre: 'Esperando aprobación', orden: 3, es_final: false, inicia_garantia: false },
  { estado_orden_id: 4, codigo: 'no_aprobado', nombre: 'No aprobado', orden: 4, es_final: false, inicia_garantia: false },
  { estado_orden_id: 5, codigo: 'en_reparacion', nombre: 'En reparación', orden: 5, es_final: false, inicia_garantia: false },
  { estado_orden_id: 6, codigo: 'reparado', nombre: 'Reparado', orden: 6, es_final: false, inicia_garantia: false },
  { estado_orden_id: 7, codigo: 'entregado', nombre: 'Entregado', orden: 7, es_final: true, inicia_garantia: true },
  { estado_orden_id: 8, codigo: 'abandonado', nombre: 'Abandonado', orden: 8, es_final: true, inicia_garantia: false },
  { estado_orden_id: 9, codigo: 'anulada', nombre: 'Anulada', orden: 9, es_final: true, inicia_garantia: false }
];
