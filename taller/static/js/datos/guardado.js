// Solo el carrito en curso. La base de datos se escribe en Django.
export const leerGuardado = () => {
  try { return JSON.parse(sessionStorage.getItem('editronic-venta') || '{}'); }
  catch { return {}; }
};
export const guardar = (nombre, borrador) => sessionStorage.setItem('editronic-venta', JSON.stringify(borrador));
