// Editronic · Piezas que usan todas las pantallas

import { dinero, tiempoDesde } from '../logica/calculos.js';
import { buscarClientes } from '../logica/clientes.js';

const iconos = new URL('../../assets/iconos/iconos.svg', import.meta.url);
export const paginas = new URL('/html/', location.origin);

export const $ = selector => document.querySelector(selector);
export const escapar = texto => String(texto ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const icono = nombre => `<svg class="icono" aria-hidden="true"><use href="${iconos}#${nombre}"/></svg>`;
export const chip = (texto, tono) => `<span class="chip chip-${tono}">${texto}</span>`;

export const opcion = (grupo, valor, texto, elegida) => `
  <label><input class="oculto" type="radio" name="${grupo}" value="${valor}" ${elegida ? 'checked' : ''}>${texto}</label>`;

export const dato = (nombre, valor) => valor ? `<div><dt>${nombre}</dt><dd>${valor}</dd></div>` : '';

export const saldoCaja = ({ saldo, apertura, ingresos, egresos }) => `
  <p class="caja-saldo"><strong>${dinero(saldo)}</strong><small>Abrió con ${dinero(apertura)}</small></p>
  <dl>
    <div><dt>Ingresos</dt><dd>${dinero(ingresos)}</dd></div>
    <div><dt>Egresos</dt><dd>${dinero(egresos)}</dd></div>
  </dl>`;

export function mostrarFilas(selector, lista, fila, vacio) {
  const cuerpo = $(selector);
  const columnas = cuerpo.closest('table').tHead.rows[0].cells.length;
  cuerpo.innerHTML = lista.map(fila).join('') || `
    <tr role="row"><td role="cell" colspan="${columnas}">${vacio}</td></tr>`;
}

export const filaOrden = (orden, estado) => `
  <tr role="row">
    <td role="cell"><a class="abrir" href="${paginas}gestion/equipos.html?orden=${orden.uuid}">${escapar(orden.numero)}</a><small>${tiempoDesde(orden.fecha_ingreso)}</small></td>
    <td role="cell">${escapar(orden.cliente)}</td>
    <td role="cell">${escapar(orden.equipo)}</td>
    <td role="cell">${escapar(orden.dano_reportado)}</td>
    <td role="cell">${chip(escapar(estado), orden.grupo ?? 'neutro')}</td>
  </tr>`;

// La espera es por «reset»: el formulario se vacía justo después de ese evento
export function activarBuscador(mostrar) {
  const buscador = $('#buscador');
  buscador.addEventListener('input', mostrar);
  buscador.addEventListener('submit', evento => evento.preventDefault());
  buscador.addEventListener('reset', () => setTimeout(() => {
    mostrar();
    $('#buscar').focus();
  }));
}

export function mostrarMetodos(selector, metodos) {
  $(selector).insertAdjacentHTML('beforeend', metodos.filter(m => m.activo).map((m, i) => opcion('metodo', m.metodo_pago_id, m.nombre, i === 0)).join(''));
}

export function mostrarCoincidencias(clientes, elegido, volver) {
  const texto = $('#cliente').value.trim();
  const encontrados = texto ? buscarClientes(clientes.filter(c => c.activo), texto) : [];
  const unico = encontrados.length === 1;
  $('#coincidencias').hidden = !texto;
  $('#coincidencias').innerHTML = encontrados.slice(0, 4).map(c =>
    opcion('cliente_id', c.cliente_id, `${escapar(c.razon_social)}<small>${escapar(c.identificacion)}</small>`, unico || c.cliente_id === elegido)).join('')
    || `<p>No está registrado. <a class="enlace" href="clientes.html?volver=${volver}#nuevo">Registrar cliente</a></p>`;
  if (encontrados.length > 4) $('#coincidencias').insertAdjacentHTML('beforeend', '<p>Hay más. Escribe el apellido o la cédula.</p>');
}

// El mensaje de cada campo va en #error- más su id
export function mostrarErrores(campos, errores) {
  campos.forEach(campo => {
    const mensaje = errores[campo.id] ?? '';
    $(`#error-${campo.id}`).textContent = mensaje;
    campo.ariaInvalid = String(mensaje !== '');
  });
  return campos.find(campo => errores[campo.id]);
}

// Separa el texto en letras. El lector de pantalla sigue leyendo la frase completa
export function hacerRodante(boton) {
  const texto = boton.textContent;
  boton.ariaLabel = texto;
  boton.innerHTML = `
    <span class="rodante" style="--total: ${texto.length}" aria-hidden="true">
      ${[...texto].map((letra, i) => `<span class="letra" style="--i: ${i}" data-letra="${letra}">${letra}</span>`).join('')}
    </span>`;
}
