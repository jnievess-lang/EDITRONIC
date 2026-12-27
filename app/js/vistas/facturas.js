// Editronic · Facturas

import { agregarMovimiento, movimientoscaja, sesionescaja } from '../datos/caja.js';
import { metodospago } from '../datos/catalogos.js';
import { ordenesreparacion } from '../datos/equipos.js';
import { anularFactura, detallefactura, facturas } from '../datos/facturas.js';
import { movimientosinventario } from '../datos/productos.js';
import { leerSesion } from '../datos/sesion.js';
import { buscarAbierta } from '../logica/caja.js';
import { cantidad, dinero, hora, tiempoDesde } from '../logica/calculos.js';
import { buscarFacturas, listarDetalle, listarDevoluciones, listarFacturas, listarPagos, resumirFacturas, revisarAbono, revisarAnulacion } from '../logica/facturas.js';
import { avisar, irAEntrada, mostrarArmazon } from './armazon.js';
import { $, activarBuscador, chip, dato, escapar, hacerRodante, mostrarErrores, mostrarFilas, mostrarMetodos } from './piezas.js';

const grupos = $('#filtro').elements.grupo;
const abono = $('#abono');
const monto = $('#monto');
const anular = $('#anular');
const anulacion = $('#anulacion');
const motivo = $('#motivo');
const tonos = { pagada: 'entregado', pendiente: 'pendiente', anulada: 'neutro' };

let abierta;

const momento = fecha => `${tiempoDesde(fecha)}, ${hora(fecha)}`;

// ---------- Contenido: lista ----------
function mostrarFacturas() {
  const texto = $('#buscar').value.trim();
  const encontradas = buscarFacturas(listarFacturas(facturas, movimientoscaja), texto);
  const lista = encontradas.filter(f => !grupos.value || f.grupo === grupos.value);
  const { pagadas, pendientes, anuladas } = resumirFacturas(encontradas);
  $('#total-todas').textContent = encontradas.length;
  $('#total-pendientes').textContent = pendientes;
  $('#total-pagadas').textContent = pagadas;
  $('#total-anuladas').textContent = anuladas;
  $('#titulo-facturas').textContent = cantidad(lista.length, 'factura');
  mostrarFilas('#facturas', lista, f => `
    <tr role="row">
      <td role="cell"><button class="abrir" type="button" value="${f.factura_id}">${escapar(f.numero)}</button><small>${tiempoDesde(f.fecha_emision)}</small></td>
      <td role="cell">${escapar(f.cliente_razon_social)}</td>
      <td role="cell" data-titulo="Total">${dinero(f.total)}</td>
      <td role="cell" data-titulo="Saldo">${dinero(f.saldo)}</td>
      <td role="cell">${chip(f.estado, tonos[f.grupo])}</td>
    </tr>`, texto
    ? `Nada coincide con «${escapar(texto)}»${grupos.value ? ' en este estado' : ''}. Prueba con el apellido o el número de factura.`
    : 'Aún no hay facturas en este estado.');
}

// ---------- Contenido: factura ----------
function mostrarDatos(factura) {
  const orden = ordenesreparacion.find(o => o.orden_reparacion_id === factura.orden_reparacion_id);
  $('#titulo-factura').textContent = factura.numero;
  $('#datos-factura').innerHTML = dato('Estado', chip(factura.estado, tonos[factura.grupo]))
    + dato('Saldo', factura.saldo && dinero(factura.saldo))
    + dato('Cliente', escapar(factura.cliente_razon_social))
    + dato('Cédula o RUC', escapar(factura.cliente_identificacion))
    + dato('Orden', orden && `<a class="enlace" href="equipos.html?orden=${orden.uuid}">${escapar(orden.numero)}</a>`)
    + dato('Fecha', momento(factura.fecha_emision))
    + dato('Anulada', factura.fecha_anulacion && momento(factura.fecha_anulacion))
    + dato('Motivo', escapar(factura.motivo_anulacion ?? ''));
}

function mostrarDetalle(factura) {
  $('#detalle').innerHTML = listarDetalle(factura, detallefactura).map(d =>
    dato(`${escapar(d.descripcion)}<small>${d.cantidad} × ${dinero(d.precio_unitario)}</small>`, dinero(d.valor))).join('')
    + dato('Subtotal sin IVA', dinero(factura.subtotal_sin_iva))
    + dato('IVA', dinero(factura.total_iva))
    + dato('Total', dinero(factura.total));
}

function mostrarPagos(factura) {
  $('#pagos').innerHTML = listarPagos(factura, movimientoscaja, metodospago).map(p => p.tipo === 'ingreso'
    ? dato(`${momento(p.fecha_hora)}<small>${p.metodo}</small>`, dinero(p.monto))
    : dato(`${momento(p.fecha_hora)}<small>Devolución, ${p.metodo}</small>`, `−${dinero(p.monto)}`)).join('')
    || dato('Aún no hay pagos', dinero(0));
}

function mostrarAbono({ saldo }) {
  abono.reset();
  abono.hidden = !saldo;
  monto.value = dinero(saldo);
  mostrarErrores([monto], {});
}

function mostrarAnulacion(factura) {
  const devoluciones = listarDevoluciones(factura, movimientoscaja, metodospago).map(d => `${dinero(d.monto)} (${d.metodo})`);
  anulacion.reset();
  anular.open = false;
  anular.hidden = factura.grupo === 'anulada';
  $('#sin-caja').hidden = anular.hidden;
  $('#devolucion').textContent = [
    movimientosinventario.some(m => m.factura_id === factura.factura_id) && 'Los productos vuelven al inventario.',
    devoluciones.length && `Se devuelven ${devoluciones.join(' y ')}.`,
    'No se puede deshacer.'
  ].filter(Boolean).join(' ');
  mostrarErrores([motivo], {});
}

// Al abrir otra vez la misma factura se conserva lo escrito
function mostrarFactura(factura_id) {
  if (factura_id !== abierta?.factura_id) {
    abierta = listarFacturas(facturas, movimientoscaja).find(f => f.factura_id === factura_id);
    mostrarDatos(abierta);
    mostrarDetalle(abierta);
    mostrarPagos(abierta);
    mostrarAbono(abierta);
    mostrarAnulacion(abierta);
  }
  $('#hoja-factura').showModal();
}

// ---------- Cambios ----------
function registrarMovimiento({ tipo, metodo_pago_id, monto, concepto }) {
  agregarMovimiento({
    sesion_caja_id: buscarAbierta(sesionescaja).sesion_caja_id,
    tipo,
    metodo_pago_id,
    monto,
    concepto: `${concepto} de ${abierta.numero}`,
    factura_id: abierta.factura_id,
    usuario_id: leerSesion().usuario_id
  });
}

function terminar(texto) {
  abierta = undefined;
  $('#hoja-factura').close();
  mostrarFacturas();
  avisar(texto);
  $('#contenido').focus({ preventScroll: true });
}

// ---------- Eventos ----------
activarBuscador(mostrarFacturas);
$('#filtro').addEventListener('change', mostrarFacturas);

$('#facturas').addEventListener('click', evento => {
  const boton = evento.target.closest('.abrir');
  if (boton) mostrarFactura(Number(boton.value));
});

abono.addEventListener('input', () => mostrarErrores([monto], {}));
anulacion.addEventListener('input', () => mostrarErrores([motivo], {}));

// El formulario se abre al final de la hoja: el foco lo trae a la vista
anular.addEventListener('toggle', () => {
  if (anular.open) motivo.focus();
});

abono.addEventListener('submit', evento => {
  evento.preventDefault();
  const revisado = revisarAbono(monto.value, abierta.saldo);
  const conError = mostrarErrores([monto], { monto: revisado.error });
  if (conError) return conError.focus();

  registrarMovimiento({ tipo: 'ingreso', metodo_pago_id: Number(abono.elements.metodo.value), monto: revisado.monto, concepto: 'Abono' });
  terminar(`Abono de ${dinero(revisado.monto)} registrado`);
});

anulacion.addEventListener('submit', evento => {
  evento.preventDefault();
  const { motivo_anulacion, error } = revisarAnulacion(motivo.value);
  const conError = mostrarErrores([motivo], { motivo: error });
  if (conError) return conError.focus();

  listarDevoluciones(abierta, movimientoscaja, metodospago).forEach(({ metodo_pago_id, monto }) =>
    registrarMovimiento({ tipo: 'egreso', metodo_pago_id, monto, concepto: 'Devolución' }));
  anularFactura(facturas.find(f => f.factura_id === abierta.factura_id), { motivo_anulacion, usuario_id: leerSesion().usuario_id });
  terminar(`Factura ${abierta.numero} anulada`);
});

// ---------- Inicio ----------
function mostrarInicio() {
  mostrarArmazon('facturas');
  document.body.classList.toggle('caja-cerrada', !buscarAbierta(sesionescaja));
  mostrarMetodos('#metodos', metodospago);
  mostrarFacturas();
  document.querySelectorAll('.boton-tecla').forEach(hacerRodante);
}

if (leerSesion()) mostrarInicio();
else irAEntrada();
