// Editronic · Menú, usuario y avisos: lo que rodea a cada pantalla

import { movimientoscaja, sesionescaja } from '../datos/caja.js';
import { accesos, menu } from '../datos/menu.js';
import { cerrarSesion, leerSesion } from '../datos/sesion.js';
import { resumirCaja } from '../logica/caja.js';
import { $, escapar, icono, paginas } from './piezas.js';

const hoja = $('#hoja');
const aviso = $('#aviso');
const compactar = $('#compactar');

// ---------- Navegación ----------
function mostrarMenu(activo) {
  const enlace = m => `
    <a href="${m.pagina ? paginas + m.pagina : `#${m.id}`}" ${m.id === activo ? 'aria-current="page"' : ''}>
      ${icono(m.id)}<span class="etiqueta">${m.nombre}</span>
    </a>`;

  const [principal, ...grupos] = menu;
  $('#menu').innerHTML = principal.modulos.map(enlace).join('') + grupos.map((g, i) => `
    <details ${i === 0 ? 'open' : ''}>
      <summary>${g.grupo}${icono('abajo')}</summary>
      ${g.modulos.map(enlace).join('')}
    </details>`).join('');

  const modulos = menu.flatMap(g => g.modulos);
  $('#accesos').innerHTML = accesos.map(id => enlace(modulos.find(m => m.id === id))).join('') + `
    <button id="abrir-hoja" type="button" aria-haspopup="dialog">${icono('mas')}<span class="etiqueta">Más</span></button>`;

  $('#modulos').innerHTML = grupos.map(g => `
    <h3>${g.grupo}</h3>
    <div class="modulos-grupo">${g.modulos.filter(m => !accesos.includes(m.id)).map(enlace).join('')}</div>`).join('') + `
    <h3>Sin conexión</h3>
    <div class="modulos-grupo">${enlace({ id: 'sin-internet', nombre: 'Registro sin internet' })}</div>`;
}

export function mostrarCajaLateral() {
  const { abierta } = resumirCaja(sesionescaja, movimientoscaja);
  $('.caja-lateral').classList.toggle('abierta', abierta);
  $('.caja-lateral').innerHTML = `${icono('caja')}<span class="etiqueta">${abierta ? 'Caja abierta' : 'Caja cerrada'}</span>`;
}

// ---------- Usuario ----------
function mostrarUsuario({ nombre, cargo }) {
  document.querySelectorAll('.usuario').forEach(e => e.innerHTML = `
    <span class="avatar" aria-hidden="true">${escapar(nombre[0])}</span>
    <p><strong>${escapar(nombre)}</strong><small>${escapar(cargo)}</small></p>`);
}

// Con replace, el botón Atrás no regresa al panel después de salir
export function irAEntrada() {
  cerrarSesion();
  location.replace(new URL('../../index.html', import.meta.url));
}

// ---------- Avisos ----------
let espera;
export function avisar(texto) {
  clearTimeout(espera);
  aviso.textContent = texto;
  aviso.classList.add('visible');
  espera = setTimeout(() => aviso.classList.remove('visible'), 3000);
}

// ---------- Eventos ----------
compactar.addEventListener('click', () => {
  const compacto = document.body.classList.toggle('compacto');
  compactar.ariaExpanded = String(!compacto);
  document.querySelectorAll('.menu a, .caja-lateral').forEach(e => e.title = compacto ? e.textContent.trim() : '');
});

// Los demás módulos aún no existen: el enlace avisa en vez de quedarse mudo
document.addEventListener('click', evento => {
  const destino = evento.target.closest('a[href^="#"]');
  if (!destino || destino.classList.contains('saltar')) return;
  evento.preventDefault();
  hoja.close();
  avisar('Esta pantalla aún no está lista');
});

// Con el botón Atrás, el navegador puede mostrar la pantalla como estaba antes de los cambios
addEventListener('pageshow', evento => {
  if (evento.persisted) location.reload();
});

// ---------- Inicio ----------
export function mostrarArmazon(activo) {
  mostrarMenu(activo);
  mostrarCajaLateral();
  mostrarUsuario(leerSesion());

  $('#abrir-hoja').addEventListener('click', () => hoja.showModal());
  document.querySelectorAll('.hoja').forEach(h => h.addEventListener('click', evento => {
    if (evento.target === h || evento.target.closest('.cerrar')) h.close();
  }));
  document.querySelectorAll('.salir').forEach(boton => boton.addEventListener('click', irAEntrada));
}
