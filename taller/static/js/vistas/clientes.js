import { operar, estado } from '../datos/estado.js';
// Editronic · Clientes

import { tarifas, tiposidentificacion } from '../datos/catalogos.js';
import { clientes } from '../datos/clientes.js';
import { leerSesion } from '../datos/sesion.js';
import { cantidad } from '../logica/calculos.js';
import { buscarClientes, listarClientes, revisarCliente } from '../logica/clientes.js';
import { avisar, irAEntrada, mostrarArmazon } from './armazon.js';
import { $, activarBuscador, escapar, hacerRodante, mostrarErrores, mostrarFilas, opcion } from './piezas.js';

const hoja = $('#hoja-cliente');
const formulario = $('#cliente');
const identificacion = $('#identificacion');
// Quien vino a registrar un cliente regresa a su pantalla con él elegido
const regresos = {
  equipos: uuid => `equipos.html?cliente=${uuid}#registrar`,
  ventas: uuid => `ventas.html?cliente=${uuid}`
};
const origen = new URLSearchParams(location.search).get('volver');
const regresar = estado.modulos.includes(origen) ? regresos[origen] : null;
const campos = [identificacion, $('#nombre'), $('#telefono'), $('#correo')];

let editado;

// ---------- Contenido ----------
function mostrarClientes() {
  const texto = $('#buscar').value.trim();
  const lista = buscarClientes(listarClientes(clientes, tiposidentificacion, tarifas), texto);
  $('#titulo-clientes').textContent = cantidad(lista.length, 'cliente');
  mostrarFilas('#clientes', lista, c => `
    <tr role="row">
      <td role="cell"><button class="abrir" type="button" value="${c.uuid}">${escapar(c.razon_social)}</button><small>${escapar(c.documento)}</small></td>
      <td role="cell">${escapar(c.telefono ?? '')}</td>
      <td role="cell">${escapar(c.correo ?? '')}</td>
      <td role="cell">${escapar(c.tarifa)}</td>
    </tr>`, texto ? `Nada coincide con «${escapar(texto)}». Prueba con el apellido o la cédula.` : 'Aún no hay clientes.');
}

function mostrarOpciones() {
  const predeterminada = tarifas.find(t => t.es_predeterminada);
  $('#tipos').insertAdjacentHTML('beforeend', tiposidentificacion.filter(t => t.activo).map((t, i) =>
    opcion('tipo_identificacion_id', t.tipo_identificacion_id, t.nombre, i === 0)).join(''));
  $('#tarifas').insertAdjacentHTML('beforeend', tarifas.filter(t => t.activo).map(t =>
    opcion('tarifa_id', t.tarifa_id, t.nombre, t === predeterminada)).join(''));
}

function mostrarTeclado() {
  const elegido = Number(formulario.elements.tipo_identificacion_id.value);
  const { codigo } = tiposidentificacion.find(t => t.tipo_identificacion_id === elegido);
  identificacion.inputMode = codigo === 'pasaporte' ? 'text' : 'numeric';
}

function mostrarDatos(cliente) {
  formulario.reset();
  mostrarErrores(campos, {});
  Object.keys(cliente ?? {}).filter(nombre => formulario.elements[nombre]).forEach(nombre => {
    formulario.elements[nombre].value = cliente[nombre] ?? '';
  });
}

// Sin cliente, la hoja es para uno nuevo. Al abrir otra vez el mismo se conserva lo escrito
function mostrarCliente(cliente) {
  if (cliente !== editado) mostrarDatos(cliente);
  editado = cliente;
  $('#titulo-cliente').textContent = cliente ? 'Editar cliente' : 'Nuevo cliente';
  mostrarTeclado();
  hoja.showModal();
}

// ---------- Eventos ----------
activarBuscador(mostrarClientes);

$('#nuevo-cliente').addEventListener('click', () => mostrarCliente());

$('#clientes').addEventListener('click', evento => {
  const boton = evento.target.closest('.abrir');
  if (boton) mostrarCliente(clientes.find(c => c.uuid === boton.value));
});

$('#tipos').addEventListener('change', mostrarTeclado);
formulario.addEventListener('input', () => mostrarErrores(campos, {}));

formulario.addEventListener('submit', async evento => {
  evento.preventDefault();
  const datos = Object.fromEntries(new FormData(formulario));
  const { cliente, errores } = revisarCliente(datos, clientes, tiposidentificacion, editado);
  const conError = mostrarErrores(campos, errores);
  if (conError) return conError.focus();

  const resultado = await operar('cliente', {...cliente, cliente_id: editado?.cliente_id ?? null});
  if (!resultado) return;
  const { uuid } = resultado;
  if (regresar) return location.replace(regresar(uuid));

  avisar(editado ? 'Cambios guardados' : 'Cliente registrado');
  formulario.reset();
  hoja.close();
  mostrarClientes();
  if (editado) $('#contenido').focus({ preventScroll: true });
  editado = undefined;
  history.replaceState(null, '', location.pathname);
});

// ---------- Inicio ----------
function mostrarInicio() {
  mostrarArmazon('clientes');
  mostrarOpciones();
  mostrarClientes();
  document.querySelectorAll('.boton-tecla').forEach(hacerRodante);
  if (location.hash === '#nuevo') mostrarCliente();
}

if (leerSesion()) mostrarInicio();
else irAEntrada();
