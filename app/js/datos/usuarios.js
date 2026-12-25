// Editronic · Usuarios de ejemplo

import { hace } from './fechas.js';

export const roles = [
  { rol_id: 1, nombre: 'Administrador', descripcion: null },
  { rol_id: 2, nombre: 'Técnico', descripcion: null },
  { rol_id: 3, nombre: 'Secretario/a', descripcion: null }
];

// Solo para este avance: en el sistema final las contraseñas no van en el código
export const usuarios = [
  { usuario_id: 1, uuid: '7fdec1f2-6c5e-4540-a1de-433478f47174', nombre_completo: 'Edison', nombre_usuario: 'edison', 
    correo: 'edison@editronic.test', 
    clave: 'taller2026', 
    rol_id: 1, intentos_fallidos: 0, bloqueado_hasta: null, activo: true, fecha_creacion: hace(200, '08:00') }
];
