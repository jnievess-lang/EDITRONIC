// Datos proporcionados por las vistas autenticadas de Django.
const nodo = document.getElementById('estado-taller');
export const estado = nodo ? JSON.parse(nodo.textContent) : {};
export const tabla = nombre => estado[nombre] ?? [];
export const csrf = () => decodeURIComponent(document.cookie.split('; ').find(c => c.startsWith('csrftoken='))?.split('=')[1] ?? '');
