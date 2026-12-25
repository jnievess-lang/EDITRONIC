// Editronic · Panel principal

import { movimientoscaja, sesionescaja } from '../datos/caja.js';
import * as catalogos from '../datos/catalogos.js';
import { clientes } from '../datos/clientes.js';
import * as taller from '../datos/equipos.js';
import { acciones } from '../datos/menu.js';
import { leerSesion } from '../datos/sesion.js';
import { resumirCaja } from '../logica/caja.js';
import { porcentaje, tiempoDesde } from '../logica/calculos.js';
import { buscarOrdenes, listarOrdenes, resumirEquipos } from '../logica/equipos.js';
import { irAEntrada, mostrarArmazon } from './armazon.js';
import { $, chip, escapar, hacerRodante, icono, mostrarFilas, saldoCaja } from './piezas.js';

const buscador = $('#buscador');
const ordenes = listarOrdenes({ ...catalogos, ...taller, clientes });

// ---------- Contenido ----------
function mostrarIndicadores({ registrados, pendientes, listos, entregados }) {
  const indicadores = [
    { icono: 'equipos', nombre: 'Equipos registrados', total: registrados },
    { icono: 'pendiente', nombre: 'Pendientes', total: pendientes, tono: 'pendiente' },
    { icono: 'reparado', nombre: 'Listos para entregar', total: listos, tono: 'reparado' },
    { icono: 'entregado', nombre: 'Entregados', total: entregados, tono: 'entregado' }
  ];
  $('#indicadores').innerHTML = indicadores.map(i => `
    <a class="indicador" href="#equipos">
      <span class="indicador-icono">${icono(i.icono)}</span>
      <span class="indicador-nombre">${i.nombre}</span>
      <span class="indicador-total">
        <strong>${i.total.toLocaleString('es-EC')}</strong>
        ${i.tono ? chip(`${porcentaje(i.total, registrados)}<span class="oculto"> del total</span>`, i.tono) : ''}
      </span>
    </a>`).join('');
}

function mostrarDestacado({ listos }) {
  const [cuantos, frase] = listos === 1
    ? ['1 equipo reparado', 'espera entrega']
    : [`${listos} equipos reparados`, 'esperan entrega'];
  $('#destacado').classList.toggle('vacio', !listos);
  $('#destacado').innerHTML = listos
    ? `<span class="redondo">${icono('ir')}</span><p><strong>${cuantos}</strong> ${frase}</p>`
    : '<p><strong>Nada por entregar.</strong> No hay equipos en espera</p>';
}

function mostrarAcciones() {
  $('#acciones').innerHTML = acciones.map(a => `
    <a class="accion" href="#${a.icono}">
      <span class="accion-icono">${icono(a.icono)}</span>
      <span><strong>${a.nombre}</strong><small>${a.detalle}</small></span>
      <span class="redondo">${icono('ir')}</span>
    </a>`).join('');
}

function mostrarOrdenes(lista, vacio) {
  mostrarFilas('#ordenes', lista, o => `
    <tr role="row">
      <td role="cell"><a href="#equipos">${escapar(o.numero)}</a><small>${tiempoDesde(o.fecha_ingreso)}</small></td>
      <td role="cell">${escapar(o.cliente)}</td>
      <td role="cell">${escapar(o.equipo)}</td>
      <td role="cell">${escapar(o.dano)}</td>
      <td role="cell">${chip(o.grupo === 'pendiente' ? 'Pendiente' : escapar(o.estado), o.grupo ?? 'neutro')}</td>
    </tr>`, `${vacio} <a class="enlace" href="#registrar">Registrar equipo</a>`);
}

function mostrarBusqueda() {
  const texto = $('#buscar').value.trim();
  document.body.classList.toggle('buscando', texto !== '');
  if (!texto) {
    $('#titulo-ordenes').textContent = 'Órdenes de servicio recientes';
    return mostrarOrdenes(ordenes.slice(0, 5), 'Aún no hay equipos.');
  }
  const encontradas = buscarOrdenes(ordenes, texto);
  $('#titulo-ordenes').textContent = encontradas.length === 1 ? '1 equipo encontrado' : `${encontradas.length} equipos encontrados`;
  mostrarOrdenes(encontradas, `Nada coincide con «${escapar(texto)}». Prueba con el apellido o el número de orden.`);
}

function mostrarCaja() {
  const caja = resumirCaja(sesionescaja, movimientoscaja);
  $('#caja-resumen').innerHTML = `
    <div class="tarjeta-titulo">
      <h2 id="titulo-caja">Estado de caja</h2>
      ${caja.abierta ? chip('Abierta', 'entregado') : chip('Cerrada', 'neutro')}
    </div>
    ${caja.abierta ? saldoCaja(caja) : '<p>Abre la caja antes de registrar cobros.</p>'}
    <a class="boton boton-claro" href="caja.html">${caja.abierta ? 'Ver caja' : 'Abrir caja'}</a>`;
}

function mostrarFecha() {
  const hoy = new Date();
  $('#fecha').dateTime = hoy.toLocaleDateString('en-CA');
  $('#fecha').textContent = hoy.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// ---------- Eventos ----------
buscador.addEventListener('input', mostrarBusqueda);
buscador.addEventListener('submit', evento => evento.preventDefault());
// El formulario se vacía justo después de este evento
buscador.addEventListener('reset', () => setTimeout(() => {
  mostrarBusqueda();
  $('#buscar').focus();
}));

// ---------- Inicio ----------
function mostrarInicio() {
  const resumen = resumirEquipos(ordenes);
  mostrarArmazon('inicio');
  mostrarIndicadores(resumen);
  mostrarDestacado(resumen);
  mostrarAcciones();
  mostrarCaja();
  mostrarFecha();
  hacerRodante($('.boton-tecla'));
  mostrarBusqueda();
}

if (leerSesion()) mostrarInicio();
else irAEntrada();
