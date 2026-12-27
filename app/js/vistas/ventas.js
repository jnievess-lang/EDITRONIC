// Editronic · Ventas

import { agregarMovimiento, sesionescaja } from '../datos/caja.js';
import * as catalogos from '../datos/catalogos.js';
import { clientes } from '../datos/clientes.js';
import { ordenesreparacion } from '../datos/equipos.js';
import { agregarFactura } from '../datos/facturas.js';
import * as almacen from '../datos/productos.js';
import { leerSesion } from '../datos/sesion.js';
import { cerrarVenta, editarCantidad, elegidos } from '../datos/ventas.js';
import { buscarAbierta, revisarMonto } from '../logica/caja.js';
import { cantidad, dinero } from '../logica/calculos.js';
import { buscarProductos, listarProductos } from '../logica/productos.js';
import { listarLineas, resumirVenta, revisarStock, revisarVenta, valorLinea } from '../logica/ventas.js';
import { avisar, irAEntrada, mostrarArmazon } from './armazon.js';
import { $, escapar, hacerRodante, icono, mostrarCoincidencias, mostrarErrores, mostrarFilas, mostrarMetodos } from './piezas.js';

const venta = $('#venta');
const producto = $('#producto');
const cliente = $('#cliente');
const monto = $('#monto');
const campos = [producto, cliente, monto];

const clienteElegido = () => clientes.find(c => c.cliente_id === Number(new FormData(venta).get('cliente_id')));
const productosConPrecio = () => listarProductos({ ...catalogos, ...almacen }, clienteElegido()?.tarifa_id);
const lineasElegidas = () => listarLineas(elegidos, productosConPrecio());
const cobroElegido = () => elegidos.find(e => e.orden_reparacion_id);
const ordenElegida = () => ordenesreparacion.find(o => o.orden_reparacion_id === cobroElegido()?.orden_reparacion_id);

// ---------- Contenido: productos ----------
function existencias({ stock }) {
  if (stock === null) return 'Servicio';
  return stock ? cantidad(stock, 'disponible') : 'Agotado';
}

function mostrarResultados() {
  const texto = producto.value.trim();
  const encontrados = texto ? buscarProductos(productosConPrecio(), texto) : [];
  $('#resultados').hidden = !texto;
  $('#resultados').innerHTML = encontrados.slice(0, 5).map(p => `
    <button type="button" value="${p.producto_id}" ${p.stock === 0 ? 'disabled' : ''}>
      <span>${escapar(p.nombre)}<small>${escapar(p.codigo)} · ${existencias(p)}</small></span>
      <strong>${dinero(p.precio)}</strong>
    </button>`).join('') || `<p>Nada coincide con «${escapar(texto)}». Prueba con otro nombre o con el código.</p>`;
  if (encontrados.length > 5) $('#resultados').insertAdjacentHTML('beforeend', '<p>Hay más. Escribe el nombre completo o el código.</p>');
}

function mostrarTarifa() {
  const tarifa = catalogos.tarifas.find(t => t.tarifa_id === clienteElegido()?.tarifa_id) ?? catalogos.tarifas.find(t => t.es_predeterminada);
  $('#tarifa').textContent = `Tarifa ${tarifa.nombre}`;
}

function mostrarLineas() {
  mostrarFilas('#lineas', lineasElegidas(), l => {
    const nombre = escapar(l.descripcion);
    const deOrden = l.producto_id === cobroElegido()?.producto_id;
    const detalle = deOrden ? `Orden ${escapar(ordenElegida().numero)}` : `${dinero(l.precio_unitario)} cada uno`;
    return `
    <tr role="row">
      <td role="cell">${nombre}<small>${detalle}</small></td>
      <td role="cell">
        <div class="unidades">
          <button class="redondo" type="button" name="restar" value="${l.producto_id}" aria-label="${l.cantidad === 1 ? 'Quitar' : 'Restar uno a'} ${nombre}">${icono(l.cantidad === 1 ? 'cerrar' : 'restar')}</button>
          <span>${l.cantidad}</span>
          <button class="redondo" type="button" name="sumar" value="${l.producto_id}" aria-label="Sumar uno a ${nombre}" ${deOrden ? 'hidden' : ''}>${icono('sumar')}</button>
        </div>
      </td>
      <td role="cell">${dinero(valorLinea(l))}</td>
    </tr>`;
  }, 'Aún no hay productos en la venta.');
}

// ---------- Contenido: cobro ----------
function textoCobrar(pagado, total) {
  if (total && pagado === 0) return 'Registrar sin cobrar';
  return pagado && pagado <= total ? `Cobrar ${dinero(pagado)}` : 'Cobrar';
}

function mostrarCobro() {
  const { subtotal_sin_iva, total_iva, total } = resumirVenta(lineasElegidas());
  const parcial = venta.elements.pago.value === 'parcial';
  const pagado = parcial ? revisarMonto(monto.value).monto : total;
  $('#pago-parcial').hidden = !parcial;
  $('#debe').textContent = pagado !== null && pagado < total ? `Debe ${dinero(total - pagado)}` : '';
  $('#subtotal').textContent = dinero(subtotal_sin_iva);
  $('#iva').textContent = dinero(total_iva);
  $('#total').textContent = dinero(total);
  $('#cobrar').textContent = textoCobrar(pagado, total);
  hacerRodante($('#cobrar'));
}

function mostrarVenta() {
  mostrarTarifa();
  mostrarResultados();
  mostrarLineas();
  mostrarCobro();
}

function mostrarClientes(elegido = clienteElegido()?.cliente_id) {
  mostrarCoincidencias(clientes, elegido, 'ventas');
  $('#sin-nombre').hidden = cliente.value.trim() !== '';
  mostrarVenta();
}

// ---------- Cambios ----------
function cambiarCantidad(producto_id, diferencia) {
  if (diferencia > 0 && producto_id === cobroElegido()?.producto_id) return avisar(`La orden ${ordenElegida().numero} ya está en la venta`);
  const unidades = (elegidos.find(e => e.producto_id === producto_id)?.cantidad ?? 0) + diferencia;
  const sinStock = revisarStock(productosConPrecio().find(p => p.producto_id === producto_id), unidades);
  if (sinStock) return avisar(sinStock);
  editarCantidad(producto_id, unidades);
  mostrarErrores(campos, {});
  mostrarVenta();
}

function registrarVenta(lineas, pagado) {
  const { usuario_id } = leerSesion();
  const { factura_id, numero } = agregarFactura({
    cliente: clienteElegido(),
    lineas,
    totales: resumirVenta(lineas),
    orden_reparacion_id: cobroElegido()?.orden_reparacion_id,
    usuario_id
  });
  if (pagado) agregarMovimiento({
    sesion_caja_id: buscarAbierta(sesionescaja).sesion_caja_id,
    tipo: 'ingreso',
    metodo_pago_id: Number(venta.elements.metodo.value),
    monto: pagado,
    concepto: `Factura ${numero}`,
    factura_id,
    usuario_id
  });
  return numero;
}

// ---------- Eventos ----------
producto.addEventListener('input', mostrarResultados);
cliente.addEventListener('input', () => mostrarClientes());
$('#coincidencias').addEventListener('change', mostrarVenta);

$('#resultados').addEventListener('click', evento => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  producto.value = '';
  cambiarCantidad(Number(boton.value), 1);
  mostrarResultados();
  producto.focus();
});

$('#lineas').addEventListener('click', evento => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  cambiarCantidad(Number(boton.value), boton.name === 'sumar' ? 1 : -1);
  ($(`#lineas [name="${boton.name}"][value="${boton.value}"]`) ?? producto).focus();
});

$('#sin-nombre').addEventListener('click', () => {
  cliente.value = 'Consumidor final';
  mostrarErrores(campos, {});
  mostrarClientes();
  cliente.focus();
});

// Enter en un buscador no cobra: agrega el producto si solo queda uno
venta.addEventListener('keydown', evento => {
  if (evento.key !== 'Enter' || evento.target.type !== 'search') return;
  evento.preventDefault();
  const botones = $('#resultados').querySelectorAll('button');
  if (evento.target === producto && botones.length === 1) botones[0].click();
});

venta.addEventListener('input', () => {
  mostrarErrores(campos, {});
  mostrarCobro();
});

venta.addEventListener('submit', evento => {
  evento.preventDefault();
  const datos = { ...Object.fromEntries(new FormData(venta)), cliente: clienteElegido() };
  const lineas = lineasElegidas();
  const revisado = revisarVenta(datos, lineas, productosConPrecio(), catalogos.tiposidentificacion);
  const conError = mostrarErrores(campos, revisado.errores);
  if (conError) return conError.focus();

  const numero = registrarVenta(lineas, revisado.monto);
  cerrarVenta();
  venta.reset();
  mostrarClientes();
  avisar(`Factura ${numero} registrada`);
  $('#contenido').focus();
  scrollTo(0, 0);
  history.replaceState(null, '', location.pathname);
});

// ---------- Inicio ----------
function mostrarInicio() {
  const nuevo = clientes.find(c => c.uuid === new URLSearchParams(location.search).get('cliente'))
    ?? clientes.find(c => c.cliente_id === ordenElegida()?.cliente_id);
  mostrarArmazon('ventas');
  document.body.classList.toggle('caja-cerrada', !buscarAbierta(sesionescaja));
  document.querySelectorAll('.boton-tecla').forEach(hacerRodante);
  mostrarMetodos('#metodos', catalogos.metodospago);
  cliente.value = nuevo?.identificacion ?? '';
  mostrarClientes(nuevo?.cliente_id);
}

if (leerSesion()) mostrarInicio();
else irAEntrada();
