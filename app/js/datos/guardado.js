// Editronic · Lo que se registra

// Dura hasta cerrar la pestaña, para verlo también en las otras pantallas
export const leerGuardado = nombre => JSON.parse(globalThis.sessionStorage?.getItem(nombre) ?? '{}');
export const guardar = (nombre, tablas) => sessionStorage.setItem(nombre, JSON.stringify(tablas));
