// Los datos persistentes y las reglas de negocio pertenecen a Django.
const nodo = document.getElementById('estado-taller');
export const estado = nodo ? JSON.parse(nodo.textContent) : {};
export const tabla = nombre => estado[nombre] ?? [];
export const csrf = () => decodeURIComponent(document.cookie.split('; ').find(c => c.startsWith('csrftoken='))?.split('=')[1] ?? '');
let ocupado = false;
export async function operar(accion, datos) {
  if (ocupado) return null;
  ocupado = true;
  const botones = Array.from(document.querySelectorAll('button[type="submit"]:not(:disabled)'));
  botones.forEach(b => b.disabled = true);
  try {
    const respuesta = await fetch('/api/operar/', {
      method: 'POST', credentials: 'same-origin',
      headers: {'Content-Type': 'application/json', 'X-CSRFToken': csrf()},
      body: JSON.stringify({accion, datos, revision: estado.revision})
    });
    if (respuesta.status === 401) { location.replace('/'); return null; }
    const json = await respuesta.json();
    if (!respuesta.ok) throw new Error(json.error || 'No se guardaron los cambios.');
    for (const [k, v] of Object.entries(json.estado)) {
      if (Array.isArray(v) && Array.isArray(estado[k])) {
        estado[k].length = 0;
        for (const fila of v) estado[k].push(fila);
      } else estado[k] = v;
    }
    return json.resultado;
  } catch (error) {
    alert(error.message || 'No fue posible conectar con el servidor.');
    return null;
  } finally {
    ocupado = false;
    botones.forEach(b => b.disabled = false);
  }
}
