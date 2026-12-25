// Editronic · Piezas que usan todas las pantallas

import { dinero } from '../logica/calculos.js';

const iconos = new URL('../../assets/iconos/iconos.svg', import.meta.url);

export const $ = selector => document.querySelector(selector);
export const escapar = texto => texto.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const icono = nombre => `<svg class="icono" aria-hidden="true"><use href="${iconos}#${nombre}"/></svg>`;
export const chip = (texto, tono) => `<span class="chip chip-${tono}">${texto}</span>`;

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
