// Editronic · Fechas de ejemplo

const unaHora = 60 * 60 * 1000;
const unDia = 24 * unaHora;

// Ecuador va 5 horas detrás de la hora UTC
export const ahora = () => new Date(Date.now() - 5 * unaHora).toISOString().slice(0, 19) + '-05:00';

// hace(1, '09:30') = ayer a las 9:30. Nunca en el futuro: un cambio de hoy va después de los ejemplos
export function hace(dias, hora) {
  const dia = new Date(Date.now() - dias * unDia).toLocaleDateString('en-CA', { timeZone: 'America/Guayaquil' });
  const fecha = `${dia}T${hora}:00-05:00`;
  const actual = ahora();
  return fecha < actual ? fecha : actual;
}
