// Editronic · Cálculos compartidos

export const sumar = (lista, campo) => lista.reduce((suma, item) => suma + item[campo], 0);

// Cuenta con su nombre: 1 = "1 cliente", 12 = "12 clientes"
export const cantidad = (total, nombre) => `${total} ${nombre}${total === 1 ? '' : 's'}`;

// Un campo que se deja en blanco se guarda como null
export const opcional = texto => texto.trim() || null;

// Sin tildes ni mayúsculas: «cedeno» encuentra a «Cedeño»
export const simplificar = texto => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const porcentaje = (parte, total) => total ? Math.round(parte / total * 100) + ' %' : '0 %';

// Convierte centavos a texto en dólares: 334450 = "$3.344,50"
const formato = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });
export const dinero = centavos => formato.format(centavos / 100);

// Convierte lo escrito a centavos: 12, 12.5, 12,50 o 1.234,50. Devuelve null si no es un monto
export function leerMonto(texto) {
  const limpio = texto.replace(/[\s$]/g, '');
  const conMiles = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpio);
  const numero = (conMiles ? limpio.replaceAll('.', '') : limpio).replace(',', '.');
  return /^\d{1,10}(\.\d{1,2})?$/.test(numero) ? Math.round(numero * 100) : null;
}

export const hora = fecha => new Date(fecha).toLocaleTimeString('es-EC', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Guayaquil' });

const unDia = 24 * 60 * 60 * 1000;
// Días de calendario en Ecuador, no periodos de 24 horas: lo de anoche es «Ayer»
const dia = fecha => Date.parse(new Date(fecha).toLocaleDateString('en-CA', { timeZone: 'America/Guayaquil' }));
export function tiempoDesde(fecha, hoy = Date.now()) {
  const dias = (dia(hoy) - dia(fecha)) / unDia;
  if (dias < 1) return 'Hoy';
  return dias === 1 ? 'Ayer' : `Hace ${dias} días`;
}
