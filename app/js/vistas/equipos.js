// Editronic · Equipos

import * as catalogos from '../datos/catalogos.js';
import { clientes } from '../datos/clientes.js';
import * as taller from '../datos/equipos.js';
import { leerSesion } from '../datos/sesion.js';
import { cantidad, dinero, hora, tiempoDesde } from '../logica/calculos.js';
import { buscarClientes } from '../logica/clientes.js';
import { buscarOrdenes, listarEquipos, listarHistorial, listarOrdenes, listarSiguientes, resumirEquipos, revisarAvance, revisarIngreso } from '../logica/equipos.js';
import { avisar, irAEntrada, mostrarArmazon } from './armazon.js';
import { $, activarBuscador, chip, escapar, filaOrden, hacerRodante, mostrarErrores, mostrarFilas, opcion } from './piezas.js';

const bd = { ...catalogos, ...taller, clientes };
const parametros = new URLSearchParams(location.search);
const grupos = $('#filtro').elements.grupo;
const registro = $('#registro');
const cliente = $('#cliente');
const dano = $('#dano');
const equipo = $('#equipo');
const avance = $('#avance');
const costo = $('#costo');

let abierta;

// ---------- Contenido: lista ----------
function mostrarOrdenes() {
  const texto = $('#buscar').value.trim();
  const encontradas = buscarOrdenes(listarOrdenes(bd), texto);
  const lista = encontradas.filter(o => !grupos.value || o.grupo === grupos.value);
  const { pendientes, listos, entregados } = resumirEquipos(encontradas);
  $('#total-todos').textContent = encontradas.length;
  $('#total-pendientes').textContent = pendientes;
  $('#total-listos').textContent = listos;
  $('#total-entregados').textContent = entregados;
  $('#titulo-ordenes').textContent = cantidad(lista.length, 'equipo');
  mostrarFilas('#ordenes', lista, o => filaOrden(o, o.estado), texto
    ? `Nada coincide con «${escapar(texto)}»${grupos.value ? ' en este estado' : ''}. Prueba con el apellido o el número de orden.`
    : 'Aún no hay equipos en este estado.');
}

// ---------- Contenido: registro ----------
function mostrarOpciones() {
  $('#tipos').insertAdjacentHTML('beforeend', catalogos.tiposequipo.filter(t => t.activo).map((t, i) =>
    opcion('tipo_equipo_id', t.tipo_equipo_id, escapar(t.nombre), i === 0)).join(''));
  $('#marca').innerHTML = '<option value="">Sin marca</option>' + catalogos.marcas.filter(m => m.activo).map(m =>
    `<option value="${m.marca_id}">${escapar(m.nombre)}</option>`).join('');
}

const clienteElegido = () => Number(new FormData(registro).get('cliente_id'));

function mostrarEquipoNuevo() {
  $('#equipo-nuevo').hidden = equipo.value !== '';
}

function mostrarAnteriores() {
  const anteriores = listarEquipos(clienteElegido(), listarOrdenes(bd), bd);
  $('#anteriores').hidden = !anteriores.length;
  equipo.innerHTML = '<option value="">Equipo nuevo</option>' + anteriores.map(e =>
    `<option value="${e.equipo_id}">${escapar(e.nombre)}</option>`).join('');
  mostrarEquipoNuevo();
}

function mostrarCoincidencias(elegido = clienteElegido()) {
  const texto = cliente.value.trim();
  const encontrados = texto ? buscarClientes(clientes.filter(c => c.activo), texto) : [];
  const unico = encontrados.length === 1;
  $('#coincidencias').hidden = !texto;
  $('#coincidencias').innerHTML = encontrados.slice(0, 4).map(c =>
    opcion('cliente_id', c.cliente_id, `${escapar(c.razon_social)}<small>${escapar(c.identificacion)}</small>`, unico || c.cliente_id === elegido)).join('')
    || '<p>No está registrado. <a class="enlace" href="clientes.html?volver#nuevo">Registrar cliente</a></p>';
  if (encontrados.length > 4) $('#coincidencias').insertAdjacentHTML('beforeend', '<p>Hay más. Escribe el apellido o la cédula.</p>');
  mostrarAnteriores();
}

const mostrarRegistro = () => $('#hoja-registro').showModal();

function mostrarClienteNuevo(uuid) {
  const { cliente_id, identificacion } = clientes.find(c => c.uuid === uuid) ?? {};
  cliente.value = identificacion ?? '';
  mostrarCoincidencias(cliente_id);
}

// ---------- Contenido: orden ----------
const dato = (nombre, valor) => valor ? `<div><dt>${nombre}</dt><dd>${valor}</dd></div>` : '';

function mostrarDatos(orden, cerrada) {
  const telefono = escapar(orden.telefono ?? '');
  $('#titulo-orden').textContent = orden.numero;
  $('#datos-orden').innerHTML = dato('Estado', chip(escapar(orden.estado), orden.grupo ?? 'neutro'))
    + dato('Cliente', escapar(orden.cliente))
    + dato('Teléfono', telefono && `<a class="enlace" href="tel:${telefono}">${telefono}</a>`)
    + dato('Equipo', escapar(orden.equipo))
    + dato('Serie', escapar(orden.serie ?? ''))
    + dato('Daño', escapar(orden.dano_reportado))
    + dato('Accesorios', escapar(orden.accesorios ?? ''))
    + dato('Notas', escapar(orden.observaciones ?? ''))
    + dato('Diagnóstico', cerrada && escapar(orden.diagnostico ?? ''))
    + dato('Costo', cerrada && orden.costo_estimado !== null && dinero(orden.costo_estimado));
  $('#historial').innerHTML = listarHistorial(orden, taller.historialestadosorden, catalogos.estadosorden).map(h =>
    dato(escapar(h.estado), `${tiempoDesde(h.fecha_hora)}, ${hora(h.fecha_hora)}`)).join('');
}

function mostrarAvance(orden, siguientes) {
  avance.hidden = !siguientes.length;
  $('#estados').innerHTML = '<legend>Cambiar estado</legend>' + opcion('codigo', orden.codigo, escapar(orden.estado), true)
    + siguientes.map(e => opcion('codigo', e.codigo, escapar(e.nombre))).join('');
  $('#diagnostico').value = orden.diagnostico ?? '';
  costo.value = orden.costo_estimado === null ? '' : dinero(orden.costo_estimado);
  mostrarErrores([costo], {});
}

// Al abrir otra vez la misma orden se conserva lo escrito
function mostrarOrden(uuid) {
  const orden = listarOrdenes(bd).find(o => o.uuid === uuid);
  if (!orden) return;
  if (uuid !== abierta?.uuid) {
    const siguientes = listarSiguientes(orden.codigo, catalogos.estadosorden);
    mostrarDatos(orden, !siguientes.length);
    mostrarAvance(orden, siguientes);
    abierta = orden;
  }
  $('#hoja-orden').showModal();
}

// ---------- Cambios ----------
function terminar(formulario, texto) {
  formulario.reset();
  formulario.closest('dialog').close();
  mostrarOrdenes();
  avisar(texto);
}

// ---------- Eventos ----------
activarBuscador(mostrarOrdenes);
$('#filtro').addEventListener('change', mostrarOrdenes);
$('#abrir-registro').addEventListener('click', mostrarRegistro);

$('#ordenes').addEventListener('click', evento => {
  const enlace = evento.target.closest('.abrir');
  if (!enlace) return;
  evento.preventDefault();
  mostrarOrden(new URL(enlace.href).searchParams.get('orden'));
});

cliente.addEventListener('input', () => mostrarCoincidencias());
$('#coincidencias').addEventListener('change', mostrarAnteriores);
equipo.addEventListener('change', mostrarEquipoNuevo);
registro.addEventListener('input', () => mostrarErrores([cliente, dano], {}));
avance.addEventListener('input', () => mostrarErrores([costo], {}));

registro.addEventListener('submit', evento => {
  evento.preventDefault();
  const datos = Object.fromEntries(new FormData(registro));
  const revisado = revisarIngreso(datos);
  const conError = mostrarErrores([cliente, dano], revisado.errores);
  if (conError) return conError.focus();

  const anterior = taller.equipos.find(e => e.equipo_id === Number(datos.equipo_id));
  const { numero } = taller.agregarOrden({
    equipo: anterior ?? taller.agregarEquipo(revisado.equipo),
    ...revisado.orden,
    usuario_id: leerSesion().usuario_id
  });
  terminar(registro, `Orden ${numero} registrada`);
  mostrarCoincidencias();
  history.replaceState(null, '', location.pathname);
});

avance.addEventListener('submit', evento => {
  evento.preventDefault();
  const datos = Object.fromEntries(new FormData(avance));
  const revisado = revisarAvance(datos, abierta);
  const conError = mostrarErrores([costo], revisado.errores);
  if (conError) return conError.focus();

  const { orden_reparacion_id, numero, codigo } = abierta;
  taller.editarOrden(orden_reparacion_id, revisado.orden);
  if (datos.codigo !== codigo) taller.agregarEstado({ orden_reparacion_id, codigo: datos.codigo, usuario_id: leerSesion().usuario_id });
  abierta = undefined;
  terminar(avance, `Orden ${numero} guardada`);
  $('#contenido').focus({ preventScroll: true });
});

// ---------- Inicio ----------
function mostrarInicio() {
  mostrarArmazon('equipos');
  grupos.value = parametros.get('grupo') ?? '';
  mostrarOpciones();
  mostrarClienteNuevo(parametros.get('cliente'));
  mostrarOrdenes();
  document.querySelectorAll('.boton-tecla').forEach(hacerRodante);
  if (location.hash === '#registrar') mostrarRegistro();
  if (parametros.has('orden')) mostrarOrden(parametros.get('orden'));
}

if (leerSesion()) mostrarInicio();
else irAEntrada();
