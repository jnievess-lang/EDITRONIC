// Editronic · Identificadores de los datos nuevos

// El mayor más uno. Contar las filas puede repetir un id
export const siguienteId = (filas, campo) => Math.max(0, ...filas.map(f => f[campo])) + 1;

export const numeroDocumento = (prefijo, id) => prefijo + String(id).padStart(6, '0');

// crypto.randomUUID solo existe en localhost o con HTTPS, y la app también se abre por IP
export function nuevoUuid() {
  const hex = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20)}`;
}
