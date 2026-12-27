// Ejecutar: node app/js/logica/pruebas.mjs
import assert from 'node:assert/strict';
import { movimientoscaja, sesionescaja } from '../datos/caja.js';
import * as catalogos from '../datos/catalogos.js';
import { clientes } from '../datos/clientes.js';
import * as taller from '../datos/equipos.js';
import { detallefactura, facturas } from '../datos/facturas.js';
import { ahora, hace } from '../datos/fechas.js';
import { nuevoUuid, numeroDocumento, siguienteId } from '../datos/identificadores.js';
import * as almacen from '../datos/productos.js';
import { usuarios as empleados } from '../datos/usuarios.js';
import { buscarAbierta, efectivoEsperado, listarCierres, listarMovimientos, resumirCaja, resumirMetodos, revisarMonto, revisarMontoPositivo, revisarMovimiento } from './caja.js';
import { cantidad, dinero, hora, leerMonto, opcional, porcentaje, sumar, tiempoDesde } from './calculos.js';
import { buscarClientes, listarClientes, revisarCliente } from './clientes.js';
import { revisarEntrada } from './entrada.js';
import { buscarOrdenes, cobroOrden, listarEquipos, listarHistorial, listarOrdenes, listarSiguientes, porCobrar, resumirEquipos, revisarAvance, revisarIngreso } from './equipos.js';
import { buscarFacturas, buscarVigente, listarDetalle, listarDevoluciones, listarFacturas, listarPagos, resumirFacturas, revisarAbono, revisarAnulacion } from './facturas.js';
import { buscarProductos, listarProductos } from './productos.js';
import { listarLineas, resumirVenta, revisarStock, revisarVenta, valorLinea } from './ventas.js';

// ---------- Clientes ----------
const { tarifas, tiposidentificacion } = catalogos;
const personas = listarClientes(clientes, tiposidentificacion, tarifas);
const nombres = texto => buscarClientes(personas, texto).map(c => c.razon_social);
const persona = { tipo_identificacion_id: '1', identificacion: ' 0000000099 ', razon_social: ' Rosa Vélez ', telefono: '', correo: ' ', direccion: '', tarifa_id: '1' };
const erroresCliente = (cambios, editado) => revisarCliente({ ...persona, ...cambios }, clientes, tiposidentificacion, editado).errores;

assert.equal(personas.length, clientes.length);
assert.deepEqual(personas.slice(0, 2).map(c => c.razon_social), ['Andrés Vera', 'Comercial Quevedo']);
assert.deepEqual([personas[0].documento, personas[0].tarifa], ['Cédula 0000000005', 'Técnico']);
assert.deepEqual(listarClientes([{ ...clientes[0], activo: false }], tiposidentificacion, tarifas), []);
assert.deepEqual(nombres('CEDENO'), ['María Cedeño']);
assert.deepEqual(nombres('0900000002'), ['Jorge Macías']);
assert.deepEqual(nombres('nadie'), []);
assert.equal(nombres('').length, personas.length);

assert.deepEqual(revisarCliente(persona, clientes, tiposidentificacion), {
  cliente: { tipo_identificacion_id: 1, identificacion: '0000000099', razon_social: 'Rosa Vélez', telefono: null, correo: null, direccion: null, tarifa_id: 1 },
  errores: {}
});
assert.deepEqual(Object.keys(erroresCliente({ identificacion: '', razon_social: ' ', telefono: 'abc', correo: 'ana@' })), ['identificacion', 'nombre', 'telefono', 'correo']);
assert.equal(erroresCliente({ identificacion: '000000009' }).identificacion, 'La cédula tiene 10 números');
assert.equal(erroresCliente({ tipo_identificacion_id: '2' }).identificacion, 'El RUC tiene 13 números');
assert.deepEqual(erroresCliente({ tipo_identificacion_id: '3', identificacion: 'AB12345' }), {});
assert.deepEqual(erroresCliente({ telefono: '+593 99 123 4567', correo: 'ana@correo.test' }), {});
assert.deepEqual(['-------', '123456', '099 123 456a'].map(telefono => Object.keys(erroresCliente({ telefono }))), Array(3).fill(['telefono']));
assert.equal(erroresCliente({ identificacion: '0000000001' }).identificacion, 'Ya está registrada: María Cedeño');
assert.deepEqual(erroresCliente({ identificacion: '0000000001' }, clientes[0]), {});

// El teléfono se guarda sin espacios ni guiones, y el pasaporte en mayúsculas: así se encuentran y no se repiten
const extranjera = revisarCliente({ ...persona, tipo_identificacion_id: '3', identificacion: 'ab12345', telefono: '099 123-4567' }, clientes, tiposidentificacion).cliente;
assert.deepEqual([extranjera.identificacion, extranjera.telefono], ['AB12345', '0991234567']);
assert.ok(revisarCliente({ ...persona, tipo_identificacion_id: '3', identificacion: 'Ab12345' }, [extranjera], tiposidentificacion).errores.identificacion);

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

// El historial va del ingreso al estado actual
assert.deepEqual(listarHistorial({ orden_reparacion_id: 162 }, taller.historialestadosorden, catalogos.estadosorden).map(h => h.estado), ['Recibido', 'Reparado', 'Entregado']);
assert.deepEqual(listarHistorial({ orden_reparacion_id: 999 }, taller.historialestadosorden, catalogos.estadosorden), []);

const pasos = codigo => listarSiguientes(codigo, catalogos.estadosorden).map(e => e.codigo);
assert.deepEqual(pasos('reparado'), ['entregado', 'abandonado']);
assert.ok(!pasos('recibido').includes('entregado'));
assert.ok(catalogos.estadosorden.every(e => e.es_final === (pasos(e.codigo).length === 0)));

// El equipo 162 ya se entregó y puede volver; el 166 sigue en el taller
assert.deepEqual(listarEquipos(5, ordenes, bd), [{ equipo_id: 162, nombre: 'Laptop Lenovo IdeaPad 3' }]);
assert.deepEqual(listarEquipos(1, ordenes, bd), []);
assert.deepEqual(listarEquipos(1, conEstado(9), bd).map(e => e.equipo_id), [166]);

const ingreso = { cliente_id: '1', tipo_equipo_id: '1', marca_id: '', modelo: ' ', serie: ' X1 ', dano_reportado: ' No enciende ', accesorios: '', observaciones: '' };
assert.deepEqual(revisarIngreso(ingreso), {
  equipo: { cliente_id: 1, tipo_equipo_id: 1, marca_id: null, modelo: null, serie: 'X1' },
  orden: { dano_reportado: 'No enciende', accesorios: null, observaciones: null },
  errores: {}
});
assert.deepEqual(Object.keys(revisarIngreso({ ...ingreso, cliente_id: undefined, dano_reportado: ' ' }).errores), ['cliente', 'dano']);

const avance = (codigo, costo) => revisarAvance({ codigo, diagnostico: ' ', costo }, { dias_garantia: 90 });
assert.deepEqual(avance('en_diagnostico', '45,50').orden, { diagnostico: null, costo_estimado: 4550, dias_garantia: 90 });
assert.deepEqual(avance('no_aprobado', '').orden, { diagnostico: null, costo_estimado: null, dias_garantia: 0 });
assert.equal(avance('reparado', '0').errores.costo, '');
assert.notEqual(avance('reparado', 'mucho').errores.costo, '');

// Para cobrar hace falta un costo, salvo que solo se cobre el diagnóstico
const alCobrar = (aprobada, costo) => revisarAvance({ codigo: 'reparado', diagnostico: '', costo, cobrar: 'si' }, { aprobada }).errores.costo;
assert.deepEqual(['45', '0', ''].map(costo => alCobrar(true, costo)), ['', 'El monto debe ser mayor que 0', 'Escribe un monto como 12,50']);
assert.equal(alCobrar(false, ''), '');

// Entregada sin aprobar, sigue siendo no aprobada
assert.deepEqual([ordenes[0].aprobada, conEstado(4)[0].aprobada], [true, false]);
const rechazada = listarOrdenes({ ...bd, historialestadosorden: [4, 7].map(estado_orden_id => ({ orden_reparacion_id: 166, estado_orden_id, fecha_hora: `2026-12-0${estado_orden_id}` })) })[0];
assert.deepEqual([rechazada.codigo, rechazada.aprobada], ['entregado', false]);

const cobrable = (grupo, aprobada, costo_estimado, factura) => porCobrar({ grupo, aprobada, costo_estimado }, factura);
assert.deepEqual([['reparado', true, null], ['reparado', false, null], ['entregado', true, 4500], ['entregado', false, null]].map(o => cobrable(...o)), Array(4).fill(true));
assert.deepEqual([['pendiente', true, 4500], [undefined, true, 4500], ['entregado', true, null], ['entregado', true, 0], ['reparado', true, 4500, {}]].map(o => cobrable(...o)), Array(5).fill(false));

const cobrada = datos => cobroOrden({ orden_reparacion_id: 160, costo_estimado: 4500, ...datos }, almacen.productos);
assert.deepEqual(cobrada({ aprobada: true }), { producto_id: 18, cantidad: 1, precio: 4500, orden_reparacion_id: 160 });
assert.deepEqual(cobrada({ aprobada: false }), { producto_id: 13, cantidad: 1, precio: null, orden_reparacion_id: 160 });

// ---------- Identificadores ----------
assert.equal(siguienteId([], 'id'), 1);
assert.equal(siguienteId([{ id: 7 }, { id: 2 }], 'id'), 8);
assert.equal(siguienteId(taller.historialestadosorden, 'historial_estado_orden_id'), 414);
assert.equal(numeroDocumento('FAC-', 12), 'FAC-000012');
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
assert.deepEqual(['5', '0', 'x'].map(m => revisarMontoPositivo(m).error), ['', 'El monto debe ser mayor que 0', 'Escribe un monto como 12,50']);
assert.deepEqual(Object.keys(revisarMovimiento({ monto: '0', concepto: ' ' }).errores), ['monto', 'concepto']);
assert.deepEqual(revisarMovimiento({ monto: '5', concepto: ' Taxi ' }), { monto: 500, concepto: 'Taxi', errores: {} });

// ---------- Productos ----------
const tienda = { ...catalogos, ...almacen };
const enTarifa = tarifa_id => listarProductos(tienda, tarifa_id);
const conCodigo = (lista, codigo) => lista.find(p => p.codigo === codigo);
const catalogo = enTarifa(1);
const codigos = texto => buscarProductos(catalogo, texto).map(p => p.codigo);

assert.equal(catalogo.length, almacen.productos.length);
assert.deepEqual(catalogo.slice(0, 2).map(p => p.nombre), ['Cambio de pantalla', 'Cambio de teclado']);
assert.deepEqual([1, 2, 3].map(t => conCodigo(enTarifa(t), 'A0001').precio), [3500, 3000, 2800]);

// La resma solo tiene precio de Público, y así queda anotado
const resma = conCodigo(enTarifa(3), 'A0005');
assert.deepEqual([resma.precio, resma.tarifa_id, resma.porcentaje_iva], [450, 1, 0]);

// La factura 4 se anuló: sus dos ratones volvieron. El lector se agotó y un servicio no lleva stock
assert.deepEqual(['A0001', 'A0002', 'R0004', 'S0001'].map(c => conCodigo(catalogo, c).stock), [7, 16, 0, null]);
assert.ok(listarProductos({ ...tienda, movimientosinventario: [] }, 1).every(p => !p.stock));
assert.ok(catalogo.every(p => p.stock === null || p.stock >= 0));
assert.deepEqual(listarProductos({ ...tienda, productos: [{ ...almacen.productos[0], activo: false }] }, 1), []);

assert.deepEqual(codigos('INALAMBRICO'), ['A0002']);
assert.deepEqual(codigos('r0002'), ['R0002']);
assert.deepEqual(codigos('nada'), []);
assert.equal(codigos('').length, catalogo.length);

// ---------- Ventas ----------
const elegir = (...pares) => pares.map(([codigo, unidades]) => ({ producto_id: conCodigo(catalogo, codigo).producto_id, cantidad: unidades }));
const venta = listarLineas(elegir(['A0001', 2], ['A0005', 3]), enTarifa(2));

// Son las mismas líneas y totales que la factura 11 de ejemplo
const factura11 = facturas.find(f => f.factura_id === 11);
const { subtotal_sin_iva, total_descuento, total_iva, total } = factura11;
assert.deepEqual(venta, detallefactura.filter(d => d.factura_id === 11).map(({ detalle_factura_id, factura_id, ...linea }) => linea));
assert.deepEqual(resumirVenta(venta), { subtotal_sin_iva, total_descuento, total_iva, total });
assert.deepEqual(resumirVenta([]), { subtotal_sin_iva: 0, total_descuento: 0, total_iva: 0, total: 0 });

// Tres líneas de $0,10: redondeadas una por una dan 27 y no 26, y aun así suman el total
const centavos = { cantidad: 1, precio_unitario: 10, descuento: 0, porcentaje_iva: 15 };
assert.deepEqual(resumirVenta([centavos, centavos, centavos]), { subtotal_sin_iva: 27, total_descuento: 0, total_iva: 3, total: 30 });
assert.equal(valorLinea({ ...centavos, cantidad: 3, descuento: 5 }), 25);
assert.deepEqual(resumirVenta([{ ...centavos, precio_unitario: 11500, descuento: 1150 }]), { subtotal_sin_iva: 9000, total_descuento: 1150, total_iva: 1350, total: 10350 });

// Una orden se cobra a su costo; el diagnóstico, al precio de siempre
const deOrden = aprobada => listarLineas([cobrada({ aprobada })], catalogo).map(l => [l.descripcion, l.precio_unitario, 'orden_reparacion_id' in l]);
assert.deepEqual([true, false].map(deOrden), [[['Reparación de equipo', 4500, false]], [['Diagnóstico', 1000, false]]]);

const conNombre = clientes.find(c => c.cliente_id === 1);
const sinNombre = clientes.find(c => c.razon_social === 'Consumidor final');
const revisar = (datos, lineas = venta) => revisarVenta({ cliente: conNombre, pago: 'completo', ...datos }, lineas, catalogo, tiposidentificacion);
const parcial = (monto, cliente = conNombre) => revisar({ cliente, pago: 'parcial', monto });

assert.deepEqual(revisar({}), { monto: 7350, errores: {} });
assert.deepEqual(revisar({ cliente: sinNombre }), { monto: 7350, errores: {} });
assert.deepEqual(revisar({ cliente: undefined }, []).errores, { producto: 'Busca y agrega un producto', cliente: 'Busca y elige un cliente' });
assert.deepEqual(['0', '50', '73,50'].map(m => parcial(m)), [0, 5000, 7350].map(monto => ({ monto, errores: {} })));
assert.equal(parcial('').errores.monto, 'Escribe un monto como 12,50');
assert.equal(parcial('73,51').errores.monto, 'El total es $73,50. Escribe ese monto o uno menor');
assert.equal(parcial('73,49', sinNombre).errores.monto, 'Consumidor final paga completo');
assert.deepEqual(parcial('73,50', sinNombre).errores, {});

// Se puede vender hasta la última unidad, y los servicios no tienen tope
const conCantidad = (codigo, unidades) => revisar({}, listarLineas(elegir([codigo, unidades]), catalogo)).errores;
assert.deepEqual(conCantidad('A0001', 7), {});
assert.equal(conCantidad('A0001', 8).producto, 'Solo hay 7 de Cargador para laptop');
assert.equal(conCantidad('R0004', 1).producto, 'Solo hay 0 de Lector para consola');
assert.deepEqual(conCantidad('S0001', 50), {});
assert.deepEqual([7, 8].map(n => revisarStock(conCodigo(catalogo, 'A0001'), n)), ['', 'Solo hay 7 de Cargador para laptop']);

// ---------- Facturas ----------
const emitidas = listarFacturas(facturas, movimientoscaja);
const factura = numero => emitidas.find(f => f.factura_id === numero);
const encontradas = texto => buscarFacturas(emitidas, texto).map(f => f.factura_id);

// Los totales guardados salen de sus líneas
facturas.forEach(f => assert.deepEqual(resumirVenta(detallefactura.filter(d => d.factura_id === f.factura_id)),
  { subtotal_sin_iva: f.subtotal_sin_iva, total_descuento: f.total_descuento, total_iva: f.total_iva, total: f.total }, f.numero));
assert.ok(detallefactura.every(d => almacen.preciosproducto.some(p => p.producto_id === d.producto_id && p.tarifa_id === d.tarifa_id && p.precio === d.precio_unitario)));

assert.deepEqual(resumirFacturas(emitidas), { pagadas: 8, pendientes: 2, anuladas: 1 });
assert.deepEqual(resumirFacturas([]), { pagadas: 0, pendientes: 0, anuladas: 0 });
assert.deepEqual([1, 4, 8, 11].map(n => [factura(n).estado, factura(n).abonado, factura(n).saldo]),
  [['Pagada', 18000, 0], ['Anulada', 0, 0], ['Con saldo', 212000, 18000], ['Con saldo', 0, 7350]]);

// La más nueva va primero, también si dos salen en el mismo segundo
assert.deepEqual(listarFacturas([1, 2].map(factura_id => ({ factura_id, fecha_emision: hace(0, '00:00'), total: 0 })), []).map(f => f.factura_id), [2, 1]);

// Al anular con pagos se devuelve el dinero: el egreso baja lo abonado
const devuelta = listarFacturas([{ ...factura11, fecha_anulacion: ahora() }], [
  { factura_id: 11, tipo: 'ingreso', monto: 5000 }, { factura_id: 11, tipo: 'egreso', monto: 5000 }
])[0];
assert.deepEqual([devuelta.grupo, devuelta.abonado, devuelta.saldo], ['anulada', 0, 0]);

assert.deepEqual(encontradas('CEDENO'), []);
assert.deepEqual(encontradas('zambrano'), [4, 2]);
assert.deepEqual(encontradas('0000000008001'), [9]);
assert.deepEqual(encontradas('FAC-000008'), [8]);
assert.equal(encontradas('').length, facturas.length);

// Al anular su factura, la orden se puede cobrar de nuevo
const deLaOrden = [{ factura_id: 1, orden_reparacion_id: 160, fecha_anulacion: ahora() }, { factura_id: 2, orden_reparacion_id: 160, fecha_anulacion: null }];
assert.equal(buscarVigente(deLaOrden, 160).factura_id, 2);
assert.equal(buscarVigente(deLaOrden.slice(0, 1), 160), undefined);
assert.equal(buscarVigente(facturas, 160), undefined);

assert.deepEqual(listarDetalle(factura(8), detallefactura).map(d => [d.descripcion, d.valor]), [['Computadora de escritorio Core i5', 230000]]);
assert.deepEqual(listarPagos(factura(8), movimientoscaja, metodospago).map(p => [p.metodo, p.monto]), [['Transferencia', 212000]]);
assert.deepEqual(listarPagos(factura(11), movimientoscaja, metodospago), []);

const devolver = pagos => listarDevoluciones(factura(11), pagos.map(([tipo, metodo_pago_id, monto]) => ({ factura_id: 11, tipo, metodo_pago_id, monto })), metodospago)
  .map(d => [d.metodo, d.monto]);
assert.deepEqual(devolver([]), []);
assert.deepEqual(devolver([['ingreso', 1, 1000], ['ingreso', 2, 500], ['ingreso', 1, 250]]), [['Efectivo', 1250], ['Transferencia', 500]]);
assert.deepEqual(devolver([['ingreso', 1, 1000], ['egreso', 1, 1000]]), []);

assert.deepEqual(revisarAbono('180', 18000), { monto: 18000, error: '' });
assert.equal(revisarAbono('180,01', 18000).error, 'Debe $180,00. Escribe ese monto o uno menor');
assert.equal(revisarAbono('0', 18000).error, 'El monto debe ser mayor que 0');
assert.equal(revisarAbono('', 18000).error, 'Escribe un monto como 12,50');
assert.deepEqual(revisarAnulacion(' Se repitió '), { motivo_anulacion: 'Se repitió', error: '' });
assert.notEqual(revisarAnulacion(' ').error, '');

// ---------- Textos ----------
assert.deepEqual([0, 1, 2].map(n => cantidad(n, 'equipo')), ['0 equipos', '1 equipo', '2 equipos']);
assert.deepEqual([' a ', ' ', ''].map(opcional), ['a', null, null]);

// ---------- Fechas ----------
assert.ok(hace(0, '23:59') <= ahora());
assert.match(hace(1, '09:30'), /T09:30:00-05:00$/);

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
