// Editronic · Fechas de ejemplo

const unaHora = 60 * 60 * 1000;
const unDia = 24 * unaHora;

// Se cuentan desde hoy para que los ejemplos no envejezcan: hace(1, '09:30') = ayer a las 9:30
export const hace = (dias, hora) =>
  `${new Date(Date.now() - dias * unDia).toLocaleDateString('en-CA', { timeZone: 'America/Guayaquil' })}T${hora}:00-05:00`;

// Ecuador va 5 horas detrás de la hora UTC
export const ahora = () => new Date(Date.now() - 5 * unaHora).toISOString().slice(0, 19) + '-05:00';
