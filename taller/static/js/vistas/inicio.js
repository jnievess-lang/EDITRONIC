// Panel principal. Los indicadores de órdenes se habilitarán al integrar Equipos.
import { estado } from '../datos/estado.js';
import { movimientoscaja, sesionescaja } from '../datos/caja.js';
import { acciones } from '../datos/menu.js';
import { leerSesion } from '../datos/sesion.js';
import { resumirCaja } from '../logica/caja.js';
import { irAEntrada, mostrarArmazon } from './armazon.js';
import { $, chip, icono, hacerRodante, mostrarFilas, saldoCaja } from './piezas.js';

function mostrarInicio() {
  mostrarArmazon('inicio');
  const hoy = new Date();
  $('#fecha').dateTime = hoy.toLocaleDateString('en-CA');
  $('#fecha').textContent = hoy.toLocaleDateString('es-EC', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
  const indicadores = [['equipos','Equipos registrados'], ['pendiente','Pendientes'],
    ['reparado','Listos para entregar'], ['entregado','Entregados']];
  $('#indicadores').innerHTML = indicadores.map(([id,nombre]) => `
    <a class="indicador" href="#equipos">
      <span class="indicador-icono">${icono(id)}</span><span class="indicador-nombre">${nombre}</span>
      <span class="indicador-total"><strong>—</strong></span>
    </a>`).join('');
  $('#destacado').innerHTML = '<p>Las órdenes estarán disponibles cuando se integre el módulo de Equipos.</p>';
  $('#destacado').classList.add('vacio');
  $('#acciones').innerHTML = acciones.map(a => `
    <a class="accion" href="#${a.icono}"><span class="accion-icono">${icono(a.icono)}</span>
      <span><strong>${a.nombre}</strong><small>${a.detalle}</small></span><span class="redondo">${icono('ir')}</span>
    </a>`).join('');
  $('#titulo-ordenes').textContent = 'Órdenes de servicio recientes';
  mostrarFilas('#ordenes', [], () => '', 'Pendiente de integración con Equipos.');
  const caja = resumirCaja(sesionescaja, movimientoscaja);
  const disponible = estado.modulos.includes('caja');
  $('#caja-resumen').innerHTML = `<div class="tarjeta-titulo"><h2 id="titulo-caja">Estado de caja</h2>
    ${disponible ? chip(caja.abierta ? 'Abierta' : 'Cerrada', caja.abierta ? 'entregado' : 'neutro') : chip('Pendiente','neutro')}</div>
    ${disponible ? (caja.abierta ? saldoCaja(caja) : '<p>Abre la caja antes de registrar cobros.</p>') : '<p>El módulo de caja se encuentra en integración.</p>'}
    ${disponible ? '<a class="boton boton-claro" href="caja.html">Ver caja</a>' : ''}`;
  $('#buscador').addEventListener('submit', e => e.preventDefault());
  hacerRodante($('.boton-tecla'));
}

if (leerSesion()) mostrarInicio();
else irAEntrada();
