// Editronic · Clientes

import { opcional, simplificar } from './calculos.js';

// ---------- Consultas ----------
export const listarClientes = (clientes, tipos, tarifas) => clientes.filter(c => c.activo).map(c => ({
  ...c,
  documento: `${tipos.find(t => t.tipo_identificacion_id === c.tipo_identificacion_id).nombre} ${c.identificacion}`,
  tarifa: tarifas.find(t => t.tarifa_id === c.tarifa_id).nombre
})).sort((a, b) => a.razon_social.localeCompare(b.razon_social, 'es'));

export const buscarClientes = (clientes, texto) => clientes.filter(c =>
  simplificar(`${c.razon_social} ${c.identificacion} ${c.telefono ?? ''}`).includes(simplificar(texto)));

// ---------- Validación ----------
const formatos = {
  cedula: { patron: /^\d{10}$/, error: 'La cédula tiene 10 números' },
  ruc: { patron: /^\d{13}$/, error: 'El RUC tiene 13 números' }
};
const otroFormato = { patron: /^\S{3,20}$/, error: 'Escribe al menos 3 letras o números, sin espacios' };

// «editado» es el cliente que se corrige: su propia identificación no cuenta como repetida
export function revisarCliente(datos, clientes, tipos, editado) {
  const cliente = {
    tipo_identificacion_id: Number(datos.tipo_identificacion_id),
    identificacion: datos.identificacion.trim().toUpperCase(),
    razon_social: datos.razon_social.trim(),
    telefono: opcional(datos.telefono)?.replace(/[\s-]/g, '') ?? null,
    correo: opcional(datos.correo),
    direccion: opcional(datos.direccion),
    tarifa_id: Number(datos.tarifa_id)
  };
  const { codigo } = tipos.find(t => t.tipo_identificacion_id === cliente.tipo_identificacion_id);
  const { patron, error } = formatos[codigo] ?? otroFormato;
  const repetido = clientes.find(c => c !== editado && c.identificacion === cliente.identificacion);

  const errores = {};
  if (!patron.test(cliente.identificacion)) errores.identificacion = error;
  else if (repetido) errores.identificacion = `Ya está registrada: ${repetido.razon_social}`;
  if (!cliente.razon_social) errores.nombre = 'Escribe el nombre del cliente';
  if (cliente.telefono !== null && !/^\+?\d{7,15}$/.test(cliente.telefono)) errores.telefono = 'Escribe un teléfono como 0991234567';
  if (cliente.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.correo)) errores.correo = 'Escribe un correo como nombre@correo.com';
  return { cliente, errores };
}
