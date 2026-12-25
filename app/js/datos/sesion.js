// Editronic · Sesión
// Se guarda en la pestaña y termina al cerrarla

export const abrirSesion = ({ usuario_id, nombre, cargo }) => sessionStorage.setItem('sesion', JSON.stringify({ usuario_id, nombre, cargo }));
export const leerSesion = () => JSON.parse(sessionStorage.getItem('sesion'));
export const cerrarSesion = () => sessionStorage.removeItem('sesion');
