// Editronic · Clientes de ejemplo

import { ahora, hace } from './fechas.js';
import { guardar, leerGuardado } from './guardado.js';
import { nuevoUuid, siguienteId } from './identificadores.js';

// Personas y empresas inventadas
export const clientes = leerGuardado('clientes').clientes ?? [
  { cliente_id: 1, uuid: '60ed794d-48f0-4177-8396-6e0ca71f6bdf', tipo_identificacion_id: 1, identificacion: '0000000001', razon_social: 'María Cedeño', telefono: '0900000001', correo: 'maria.cedeno@correo.test', direccion: 'Quevedo', tarifa_id: 1, activo: true, fecha_creacion: hace(0, '10:10') },
  { cliente_id: 2, uuid: '99574120-75c4-4656-ae16-02a75e87f476', tipo_identificacion_id: 1, identificacion: '0000000002', razon_social: 'Jorge Macías', telefono: '0900000002', correo: null, direccion: 'Quevedo', tarifa_id: 1, activo: true, fecha_creacion: hace(0, '08:55') },
  { cliente_id: 3, uuid: 'd00709eb-ad89-42cf-8f28-f065f0380373', tipo_identificacion_id: 2, identificacion: '0000000003001', razon_social: 'Comercial Quevedo', telefono: '0900000003', correo: 'comercial@correo.test', direccion: 'Quevedo', tarifa_id: 3, activo: true, fecha_creacion: hace(200, '09:00') },
  { cliente_id: 4, uuid: '762d0d1a-8504-41e5-85a3-85e0a7a388f4', tipo_identificacion_id: 1, identificacion: '0000000004', razon_social: 'Lucía Zambrano', telefono: '0900000004', correo: 'lucia@correo.test', direccion: null, tarifa_id: 1, activo: true, fecha_creacion: hace(3, '11:20') },
  { cliente_id: 5, uuid: 'fc0f04e5-5e01-4cab-bc72-36d6d13773aa', tipo_identificacion_id: 1, identificacion: '0000000005', razon_social: 'Andrés Vera', telefono: '0900000005', correo: null, direccion: 'Quevedo', tarifa_id: 2, activo: true, fecha_creacion: hace(90, '15:00') },
  { cliente_id: 6, uuid: '9d256777-b69b-4ae4-8edf-72aad83dd997', tipo_identificacion_id: 1, identificacion: '0000000006', razon_social: 'María Zambrano', telefono: '0900000006', correo: 'maria.zambrano@correo.test', direccion: 'Quevedo', tarifa_id: 1, activo: true, fecha_creacion: hace(6, '16:30') },
  { cliente_id: 7, uuid: 'e90729aa-0af0-48bd-adfe-ae7eb56c57b0', tipo_identificacion_id: 1, identificacion: '0000000007', razon_social: 'Pedro Alcívar', telefono: '0900000007', correo: null, direccion: null, tarifa_id: 1, activo: true, fecha_creacion: hace(9, '09:40') },
  { cliente_id: 8, uuid: '0703e46f-5f81-4b2b-bd58-2422e04ca359', tipo_identificacion_id: 2, identificacion: '0000000008001', razon_social: 'Escuela Los Girasoles', telefono: '0900000008', correo: 'girasoles@correo.test', direccion: 'Quevedo', tarifa_id: 3, activo: true, fecha_creacion: hace(200, '10:00') },
  { cliente_id: 9, uuid: 'e562c1b9-92b9-421e-9573-5339013107e1', tipo_identificacion_id: 2, identificacion: '0000000009001', razon_social: 'Farmacia Luna Nueva', telefono: '0900000009', correo: 'lunanueva@correo.test', direccion: 'Quevedo', tarifa_id: 1, activo: true, fecha_creacion: hace(200, '10:20') },
  { cliente_id: 10, uuid: 'f3c1adff-b08c-44c6-a244-b21f6fb2eceb', tipo_identificacion_id: 2, identificacion: '0000000010001', razon_social: 'Hotel Brisa Azul', telefono: '0900000010', correo: 'brisaazul@correo.test', direccion: 'Quevedo', tarifa_id: 1, activo: true, fecha_creacion: hace(200, '10:40') },
  { cliente_id: 11, uuid: '4a1dd8ee-675e-4a38-b83f-18285b7aad3d', tipo_identificacion_id: 2, identificacion: '0000000011001', razon_social: 'Papelería El Lápiz Rojo', telefono: '0900000011', correo: 'lapizrojo@correo.test', direccion: 'Quevedo', tarifa_id: 1, activo: true, fecha_creacion: hace(200, '11:00') },
  { cliente_id: 12, uuid: 'f4f440fb-7cf7-4583-9b03-453ce1f91271', tipo_identificacion_id: 2, identificacion: '0000000012001', razon_social: 'Cooperativa Horizonte', telefono: '0900000012', correo: 'horizonte@correo.test', direccion: 'Quevedo', tarifa_id: 3, activo: true, fecha_creacion: hace(200, '11:20') },
  { cliente_id: 13, uuid: '1679b57b-b165-4fc5-bdaa-87b94c122ba5', tipo_identificacion_id: 4, identificacion: '9999999999999', razon_social: 'Consumidor final', telefono: null, correo: null, direccion: null, tarifa_id: 1, activo: true, fecha_creacion: hace(200, '08:00') }
];

const guardarClientes = () => guardar('clientes', { clientes });

// ---------- Cambios ----------
export function agregarCliente(datos) {
  const cliente = { cliente_id: siguienteId(clientes, 'cliente_id'), uuid: nuevoUuid(), ...datos, activo: true, fecha_creacion: ahora() };
  clientes.push(cliente);
  guardarClientes();
  return cliente;
}

export function editarCliente(cliente, datos) {
  Object.assign(cliente, datos);
  guardarClientes();
  return cliente;
}
