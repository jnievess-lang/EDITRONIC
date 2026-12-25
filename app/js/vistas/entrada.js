// Editronic · Inicio de sesión

import { abrirSesion } from '../datos/sesion.js';
import { roles, usuarios } from '../datos/usuarios.js';
import { revisarEntrada } from '../logica/entrada.js';
import { $, hacerRodante, icono, mostrarErrores } from './piezas.js';

const formulario = $('#entrada');
const correo = $('#correo');
const clave = $('#clave');
const verClave = $('#ver-clave');

// ---------- Eventos ----------
formulario.addEventListener('submit', evento => {
  evento.preventDefault();
  const { usuario, errores } = revisarEntrada(usuarios, correo.value, clave.value);
  mostrarErrores([correo, clave], errores);
  if (errores.correo) return correo.focus();
  if (errores.clave) return clave.select();
  abrirSesion({ usuario_id: usuario.usuario_id, nombre: usuario.nombre_completo, cargo: roles.find(r => r.rol_id === usuario.rol_id).nombre });
  location.replace('html/inicio.html');
});

formulario.addEventListener('input', () => mostrarErrores([correo, clave], {}));

verClave.addEventListener('click', () => {
  const mostrar = clave.type === 'password';
  clave.type = mostrar ? 'text' : 'password';
  verClave.ariaPressed = String(mostrar);
  verClave.innerHTML = icono(mostrar ? 'ojo-tachado' : 'ojo');
});

// ---------- Inicio ----------
hacerRodante($('.boton-tecla'));
