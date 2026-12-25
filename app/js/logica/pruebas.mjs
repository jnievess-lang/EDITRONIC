// Ejecutar: node app/js/logica/pruebas.mjs
import assert from 'node:assert/strict';
import { movimientoscaja, sesionescaja } from '../datos/caja.js';
import * as catalogos from '../datos/catalogos.js';
import { clientes } from '../datos/clientes.js';
import * as taller from '../datos/equipos.js';
import { nuevoUuid, siguienteId } from '../datos/identificadores.js';
import { usuarios as empleados } from '../datos/usuarios.js';
import { buscarAbierta, efectivoEsperado, listarCierres, listarMovimientos, resumirCaja, resumirMetodos, revisarMonto, revisarMovimiento } from './caja.js';
import { dinero, hora, leerMonto, porcentaje, sumar, tiempoDesde } from './calculos.js';
import { revisarEntrada } from './entrada.js';
import { buscarOrdenes, listarOrdenes, resumirEquipos } from './equipos.js';

// ---------- Equipos ----------
const bd = { ...catalogos, ...taller, clientes };
const ordenes = listarOrdenes(bd);
const numeros = texto => buscarOrdenes(ordenes, texto).map(o => o.numero);

assert.deepEqual(resumirEquipos(ordenes), { registrados: 166, pendientes: 105, listos: 10, entregados: 51 });
assert.equal(resumirEquipos([]).registrados, 0);
assert.equal(porcentaje(105, 166), '63 %');
assert.equal(porcentaje(0, 0), '0 %');
assert.deepEqual(numeros('CEDENO'), ['OR-000166']);
assert.deepEqual(numeros('maria zambrano'), ['OR-000161']);
assert.deepEqual(numeros('000163'), ['OR-000163']);
assert.deepEqual(numeros('nadie'), []);
assert.equal(numeros('').length, ordenes.length);
assert.deepEqual(ordenes.slice(0, 3).map(o => o.equipo), ['Laptop HP 250 G8', 'Impresora Epson L3250', 'PC de escritorio']);

// La orden 166 pasa a otro estado: cuenta el último registro
const conEstado = estado_orden_id => listarOrdenes({ ...bd, historialestadosorden: [
  { orden_reparacion_id: 166, estado_orden_id, fecha_hora: '9999-12-31T00:00:00-05:00' }, ...taller.historialestadosorden
] });
assert.equal(conEstado(4)[0].estado, 'No aprobado');
assert.deepEqual(resumirEquipos(conEstado(4)), { registrados: 166, pendientes: 104, listos: 11, entregados: 51 });
assert.deepEqual(resumirEquipos(conEstado(9)), { registrados: 165, pendientes: 104, listos: 10, entregados: 51 });

// Una orden sin historial cuenta como recibida
const sinHistorial = listarOrdenes({ ...bd, historialestadosorden: [] });
assert.equal(sinHistorial[0].estado, 'Recibido');
assert.equal(resumirEquipos(sinHistorial).pendientes, 166);

// ---------- Identificadores ----------
assert.equal(siguienteId([], 'id'), 1);
assert.equal(siguienteId([{ id: 7 }, { id: 2 }], 'id'), 8);
assert.equal(siguienteId(taller.historialestadosorden, 'historial_estado_orden_id'), 414);
assert.match(nuevoUuid(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
assert.notEqual(nuevoUuid(), nuevoUuid());

// ---------- Caja ----------
const { metodospago } = catalogos;
const abierta = buscarAbierta(sesionescaja);
const { saldo } = resumirCaja(sesionescaja, movimientoscaja);

assert.equal(dinero(saldo), '$3.344,50');
assert.equal(resumirCaja([], []).abierta, false);
assert.equal(resumirCaja([{ ...abierta, fecha_cierre: '2026-12-24T18:00:00-05:00' }], movimientoscaja).abierta, false);
assert.equal(resumirCaja([{ ...abierta, sesion_caja_id: 99 }], movimientoscaja).saldo, 20000);

// Los métodos suman el saldo, y el último movimiento lo deja igual
assert.equal(efectivoEsperado(abierta, movimientoscaja, metodospago), 39950);
assert.equal(sumar(resumirMetodos(abierta, movimientoscaja, metodospago), 'total'), saldo);
const movimientos = listarMovimientos(abierta, movimientoscaja, metodospago);
assert.equal(movimientos[0].saldo, saldo);
assert.equal(movimientos.at(-1).saldo, 23500);
assert.deepEqual(listarCierres(sesionescaja, movimientoscaja, metodospago, empleados).map(c => c.diferencia), [-250, 0]);

assert.deepEqual(['12', '12.5', '12,50', '$ 1.234,50', '1.500', '0'].map(leerMonto), [1200, 1250, 1250, 123450, 150000, 0]);
assert.deepEqual(['', 'doce', '-5', '1,500', '12,505', '1.2.3'].map(leerMonto), Array(6).fill(null));
assert.equal(leerMonto('4.35'), 435);
assert.equal(revisarMonto('0').error, '');
assert.notEqual(revisarMonto('').error, '');
assert.deepEqual(Object.keys(revisarMovimiento({ monto: '0', concepto: ' ' }).errores), ['monto', 'concepto']);
assert.deepEqual(revisarMovimiento({ monto: '5', concepto: ' Taxi ' }), { monto: 500, concepto: 'Taxi', errores: {} });

// ---------- Fechas ----------
const medianoche = Date.parse('2026-12-25T00:10:00-05:00');
assert.equal(tiempoDesde('2026-12-25T00:05:00-05:00', medianoche), 'Hoy');
assert.equal(tiempoDesde('2026-12-24T23:50:00-05:00', medianoche), 'Ayer');
assert.equal(tiempoDesde('2026-12-22T08:00:00-05:00', medianoche), 'Hace 3 días');

// El navegador separa «a. m.» con espacios especiales
const horaSimple = fecha => hora(fecha).replace(/\s/g, ' ');
assert.equal(horaSimple('2026-12-25T08:05:00-05:00'), '8:05 a. m.');
assert.equal(horaSimple('2026-12-25T00:00:00-05:00'), '12:00 a. m.');
assert.equal(horaSimple('2026-12-25T12:00:00-05:00'), '12:00 p. m.');
assert.equal(horaSimple('2026-12-25T20:30:00Z'), '3:30 p. m.');

// ---------- Entrada ----------
const usuarios = [{ nombre_completo: 'Ana', correo: 'ana@taller.test', clave: 'Clave1' }];
const campos = (correo, clave) => Object.keys(revisarEntrada(usuarios, correo, clave).errores);

assert.equal(revisarEntrada(usuarios, 'ana@taller.test', 'Clave1').usuario.nombre_completo, 'Ana');
assert.equal(revisarEntrada(usuarios, 'ana@taller.test', 'clave1').usuario, undefined);
assert.deepEqual(campos('ana@taller.test', 'Clave1'), []);
assert.deepEqual(campos(' ANA@taller.test ', 'Clave1'), []);
assert.deepEqual(campos('ana@taller.test', 'clave1'), ['clave']);
assert.deepEqual(campos('otra@taller.test', 'Clave1'), ['clave']);
assert.deepEqual(campos('ana', 'Clave1'), ['correo']);
assert.deepEqual(campos('', ''), ['correo', 'clave']);

console.log('Todo correcto');
