// Editronic · Caja

import { abrirCaja, agregarMovimiento, cerrarCaja, movimientoscaja, sesionescaja } from '../datos/caja.js';
import { metodospago } from '../datos/catalogos.js';
import { leerSesion } from '../datos/sesion.js';
import { usuarios } from '../datos/usuarios.js';
import { buscarAbierta, efectivoEsperado, listarCierres, listarMovimientos, resumirCaja, resumirMetodos, revisarMonto, revisarMovimiento } from '../logica/caja.js';
import { dinero, hora, tiempoDesde } from '../logica/calculos.js';
import { avisar, irAEntrada, mostrarArmazon, mostrarCajaLateral } from './armazon.js';
import { $, chip, escapar, hacerRodante, mostrarErrores, mostrarFilas, saldoCaja } from './piezas.js';

const apertura = $('#apertura');
const movimiento = $('#movimiento');
const cierre = $('#cierre');
const base = $('#base');
const monto = $('#monto');
const concepto = $('#concepto');
const contado = $('#contado');

// ---------- Contenido ----------
const textoDiferencia = d => d === 0 ? 'Cuadra' : `${d < 0 ? 'Faltan' : 'Sobran'} ${dinero(Math.abs(d))}`;
const tonoDiferencia = d => d === 0 ? 'entregado' : d < 0 ? 'pendiente' : 'neutro';

function mostrarSaldo(sesion) {
  const metodos = resumirMetodos(sesion, movimientoscaja, metodospago);
  $('#saldo').innerHTML = `
    ${saldoCaja(resumirCaja(sesionescaja, movimientoscaja))}
    <dl class="metodos">${metodos.map(m => `<div><dt>${m.nombre}</dt><dd>${dinero(m.total)}</dd></div>`).join('')}</dl>`;
}

function mostrarMovimientos(sesion) {
  mostrarFilas('#movimientos', listarMovimientos(sesion, movimientoscaja, metodospago), m => `
    <tr role="row">
      <td role="cell">${escapar(m.concepto)}<small>${tiempoDesde(m.fecha_hora)}, ${hora(m.fecha_hora)}</small></td>
      <td role="cell">${m.metodo}</td>
      <td role="cell">${m.tipo === 'ingreso' ? '+' : '−'}${dinero(m.monto)}</td>
      <td role="cell" data-titulo="Saldo">${dinero(m.saldo)}</td>
    </tr>`, 'Aún no hay movimientos.');
}

function mostrarCierres() {
  mostrarFilas('#cierres', listarCierres(sesionescaja, movimientoscaja, metodospago, usuarios), c => `
    <tr role="row">
      <td role="cell">${tiempoDesde(c.fecha)}<small>${hora(c.fecha)}, ${escapar(c.usuario)}</small></td>
      <td role="cell" data-titulo="Esperado">${dinero(c.esperado)}</td>
      <td role="cell" data-titulo="Contado">${dinero(c.contado)}</td>
      <td role="cell">${chip(textoDiferencia(c.diferencia), tonoDiferencia(c.diferencia))}</td>
    </tr>`, 'Aún no hay cierres.');
}

function mostrarCaja() {
  const sesion = buscarAbierta(sesionescaja);
  document.body.classList.toggle('caja-cerrada', !sesion);
  $('#detalle').textContent = sesion
    ? `Abierta ${tiempoDesde(sesion.fecha_apertura).toLowerCase()} a las ${hora(sesion.fecha_apertura)}`
    : 'Cerrada';
  if (sesion) {
    mostrarSaldo(sesion);
    mostrarMovimientos(sesion);
  }
  mostrarCierres();
  mostrarCajaLateral();
}

function mostrarMetodos() {
  $('#metodos').insertAdjacentHTML('beforeend', metodospago.filter(m => m.activo).map((m, i) => `
    <label><input class="oculto" type="radio" name="metodo" value="${m.metodo_pago_id}" ${i === 0 ? 'checked' : ''}>${m.nombre}</label>`).join(''));
}

// ---------- Cambios ----------
function terminar(formulario, texto) {
  formulario.reset();
  formulario.closest('dialog')?.close();
  mostrarCaja();
  avisar(texto);
}

function mostrarDiferencia() {
  const revisado = revisarMonto(contado.value);
  const esperado = efectivoEsperado(buscarAbierta(sesionescaja), movimientoscaja, metodospago);
  $('#esperado').textContent = dinero(esperado);
  $('#diferencia').textContent = revisado.monto === null ? '' : textoDiferencia(revisado.monto - esperado);
}

// ---------- Eventos ----------
$('#nuevo-movimiento').addEventListener('click', () => $('#hoja-movimiento').showModal());

$('#abrir-cierre').addEventListener('click', () => {
  mostrarDiferencia();
  $('#hoja-cierre').showModal();
});

apertura.addEventListener('submit', evento => {
  evento.preventDefault();
  const { monto: base_inicial, error } = revisarMonto(base.value);
  const conError = mostrarErrores([base], { base: error });
  if (conError) return conError.focus();
  abrirCaja({ base_inicial, usuario_id: leerSesion().usuario_id });
  terminar(apertura, 'Caja abierta');
  $('#contenido').focus();
});

movimiento.addEventListener('submit', evento => {
  evento.preventDefault();
  const datos = Object.fromEntries(new FormData(movimiento));
  const revisado = revisarMovimiento(datos);
  const conError = mostrarErrores([monto, concepto], revisado.errores);
  if (conError) return conError.focus();
  agregarMovimiento({
    sesion_caja_id: buscarAbierta(sesionescaja).sesion_caja_id,
    tipo: datos.tipo,
    metodo_pago_id: Number(datos.metodo),
    monto: revisado.monto,
    concepto: revisado.concepto,
    usuario_id: leerSesion().usuario_id
  });
  terminar(movimiento, 'Movimiento registrado');
});

cierre.addEventListener('submit', evento => {
  evento.preventDefault();
  const { monto: monto_contado_cierre, error } = revisarMonto(contado.value);
  const conError = mostrarErrores([contado], { contado: error });
  if (conError) return conError.focus();
  cerrarCaja(buscarAbierta(sesionescaja), { monto_contado_cierre, usuario_id: leerSesion().usuario_id });
  terminar(cierre, 'Caja cerrada');
  $('#contenido').focus();
});

apertura.addEventListener('input', () => mostrarErrores([base], {}));
movimiento.addEventListener('input', () => mostrarErrores([monto, concepto], {}));
cierre.addEventListener('input', () => {
  mostrarErrores([contado], {});
  mostrarDiferencia();
});

// ---------- Inicio ----------
function mostrarInicio() {
  mostrarArmazon('caja');
  mostrarMetodos();
  mostrarCaja();
  document.querySelectorAll('.boton-tecla').forEach(hacerRodante);
}

if (leerSesion()) mostrarInicio();
else irAEntrada();
