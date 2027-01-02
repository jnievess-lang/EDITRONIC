// Editronic · Productos

import { simplificar } from './calculos.js';

const contarStock = (producto_id, movimientos) => movimientos
  .filter(m => m.producto_id === producto_id)
  .reduce((suma, m) => suma + (m.tipo === 'entrada' ? m.cantidad : -m.cantidad), 0);

// ---------- Consultas ----------
// «tarifa_id» es la que se aplicó de verdad: sin precio propio, un producto usa el de la predeterminada
export function listarProductos({ productos, preciosproducto, movimientosinventario, categoriasproducto, tiposiva, tarifas }, tarifa_id) {
  const predeterminada = tarifas.find(t => t.es_predeterminada).tarifa_id;
  return productos.filter(p => p.activo).map(p => {
    const precios = preciosproducto.filter(x => x.producto_id === p.producto_id);
    const aplicado = precios.find(x => x.tarifa_id === tarifa_id) ?? precios.find(x => x.tarifa_id === predeterminada);
    const { es_servicio } = categoriasproducto.find(c => c.categoria_producto_id === p.categoria_producto_id);
    return {
      ...p,
      tarifa_id: aplicado.tarifa_id,
      precio: aplicado.precio,
      porcentaje_iva: tiposiva.find(t => t.tipo_iva_id === p.tipo_iva_id).porcentaje,
      stock: es_servicio ? null : contarStock(p.producto_id, movimientosinventario)
    };
  }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

export const buscarProductos = (productos, texto) => productos.filter(p =>
  simplificar(`${p.codigo} ${p.nombre}`).includes(simplificar(texto)));
