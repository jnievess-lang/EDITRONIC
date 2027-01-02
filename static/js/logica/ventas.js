// Editronic · Ventas

import { revisarMonto } from './caja.js';
import { dinero, sumar } from './calculos.js';

// ---------- Líneas ----------
export const valorLinea = linea => linea.cantidad * linea.precio_unitario - linea.descuento;

const valorSinIva = linea => Math.round(valorLinea(linea) * 100 / (100 + linea.porcentaje_iva));

// «elegidos» son los productos de la venta con su cantidad. «productos» ya trae el precio de la tarifa del cliente; el de una orden es el acordado
export const listarLineas = (elegidos, productos) => elegidos.map(({ producto_id, cantidad, precio }) => {
  const producto = productos.find(p => p.producto_id === producto_id);
  return {
    producto_id,
    tarifa_id: producto.tarifa_id,
    descripcion: producto.nombre,
    cantidad,
    precio_unitario: precio ?? producto.precio,
    descuento: 0,
    porcentaje_iva: producto.porcentaje_iva,
    costo_unitario: producto.precio_compra
  };
});

// El IVA se redondea en cada línea, como en la base: redondear solo el total puede dar un centavo distinto
export function resumirVenta(lineas) {
  const total = lineas.reduce((suma, l) => suma + valorLinea(l), 0);
  const subtotal_sin_iva = lineas.reduce((suma, l) => suma + valorSinIva(l), 0);
  return { subtotal_sin_iva, total_descuento: sumar(lineas, 'descuento'), total_iva: total - subtotal_sin_iva, total };
}

// ---------- Validación ----------
export const revisarStock = ({ stock, nombre }, cantidad) =>
  stock !== null && cantidad > stock ? `Solo hay ${stock} de ${nombre}` : '';

const esConsumidorFinal = (cliente, tipos) =>
  tipos.find(t => t.tipo_identificacion_id === cliente?.tipo_identificacion_id)?.codigo === 'consumidor_final';

function revisarPago({ cliente, pago, monto }, total, tipos) {
  if (pago !== 'parcial') return { monto: total, error: '' };
  const revisado = revisarMonto(monto);
  if (revisado.error) return revisado;
  if (revisado.monto > total) return { ...revisado, error: `El total es ${dinero(total)}. Escribe ese monto o uno menor` };
  if (revisado.monto < total && esConsumidorFinal(cliente, tipos)) return { ...revisado, error: 'Consumidor final paga completo' };
  return revisado;
}

export function revisarVenta(datos, lineas, productos, tipos) {
  const { monto, error } = revisarPago(datos, resumirVenta(lineas).total, tipos);
  const sinStock = lineas.map(l => revisarStock(productos.find(p => p.producto_id === l.producto_id), l.cantidad)).find(Boolean);

  const errores = {};
  if (!lineas.length) errores.producto = 'Busca y agrega un producto';
  if (sinStock) errores.producto = sinStock;
  if (!datos.cliente) errores.cliente = 'Busca y elige un cliente';
  if (error) errores.monto = error;
  return { monto, errores };
}
