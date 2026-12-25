// Editronic · Inicio de sesión

// Devuelve el usuario, o el mensaje de cada campo con problema
export function revisarEntrada(usuarios, correo, clave) {
  const errores = {};
  if (!correo.includes('@')) errores.correo = 'Escribe un correo como nombre@correo.com';
  if (!clave) errores.clave = 'Escribe tu contraseña';
  if (errores.correo || errores.clave) return { errores };

  const usuario = usuarios.find(u => u.correo === correo.trim().toLowerCase() && u.clave === clave);
  return usuario ? { usuario, errores } : { errores: { clave: 'El correo o la contraseña están mal' } };
}
