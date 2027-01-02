# Forma de los datos en JS

Documento histórico de la fase de prototipado: los arrays de la antigua carpeta `app/js/datos/` imitaban las tablas. Esa carpeta ya no forma parte de la aplicación activa; Django gestiona el estado persistente. Las columnas están en [entidades.md](entidades.md).

## Reglas

1. **Mismos nombres que las columnas**, con guion bajo: `razon_social`, `fecha_ingreso`.
2. **Un array por tabla**, sin el prefijo `tb`. Se unen por id: `cliente_id: 1`.
3. **`uuid` en la URL**, nunca el id: `cliente.html?id=3f0c…`.
4. **Dinero en centavos.** Es la única diferencia con la base: `11500` aquí, `115.00` allá. Los costos de ejemplo usan centavos completos; las fracciones de centavo solo existen en la base.
5. **Fechas en ISO con la zona de Ecuador:** `'2026-12-24T09:30:00-05:00'`. «Hoy» o «Hace 3 días» se calcula al mostrar con `tiempoDesde`. Los ejemplos usan `hace(3, '09:30')`, de `fechas.js`, para que siempre parezcan recientes.
6. **Lo que se calcula no se guarda** (ver la tabla de abajo).
7. **Personas inventadas**, con cédulas que empiezan en `00` y correos `.test`. Nada sale del sistema viejo. «Consumidor final» lleva `9999999999999`, el número genérico del SRI.

## Qué arrays usa cada módulo

| Módulo | Archivo | Arrays |
|---|---|---|
| Todos | `catalogos.js` | `tiposidentificacion`, `tiposiva`, `metodospago`, `marcas`, `categoriasproducto`, `tarifas`, `tiposequipo`, `estadosorden` |
| Clientes | `clientes.js` | `clientes` |
| Equipos, Inventario de equipos | `equipos.js` | `equipos`, `ordenesreparacion`, `historialestadosorden`, `detalleorden` |
| Productos, Inventario | `productos.js` | `productos`, `preciosproducto`, `movimientosinventario` |
| Ventas, Facturas, Cuentas por cobrar | `facturas.js` | `facturas`, `detallefactura` |
| Proformas | `proformas.js` | `proformas`, `detalleproforma` |
| Compras | `compras.js` | `proveedores`, `compras`, `detallecompra` |
| Caja | `caja.js` | `sesionescaja`, `movimientoscaja` |
| Empleados | `usuarios.js` | `usuarios`, `roles` |
| Configuración | `configuracion.js` | `configuracion` (un objeto), `secuencias` |

Ventas, Facturas y Cuentas por cobrar son tres vistas de la misma tabla.

## Qué se calcula

| Dato | De dónde sale |
|---|---|
| Estado actual de una orden | Último registro de `historialestadosorden` |
| Fecha de entrega y fin de garantía | Registro «Entregado», más `dias_garantia` |
| Stock | Entradas menos salidas de `movimientosinventario` |
| Abonado | Ingresos menos egresos de `movimientoscaja` con ese `factura_id` |
| Saldo | `total` menos abonado, o 0 si está anulada |
| Cuentas por cobrar | Facturas con saldo mayor que 0 |
| Efectivo esperado en caja | `base_inicial` más los movimientos con método en efectivo |
| Proforma vencida o convertida | `fecha_emision` más `vigencia_dias`, o si alguna factura la usa |

## Estados de una orden

El panel agrupa los nueve estados en tres. Abandonado y Anulada no se cuentan ahí:

| En el panel | Estados |
|---|---|
| Pendiente | Recibido, En diagnóstico, Esperando aprobación, En reparación |
| Listo para entregar | Reparado, **No aprobado** (el cliente también debe retirarlo) |
| Entregado | Entregado |
| Solo en el historial | Abandonado, Anulada |

El programa compara el `codigo` del estado (`entregado`), nunca su nombre visible.

## Ejemplos

```js
export const clientes = [
  { cliente_id: 1, uuid: '3f0c1b52-7a4e-4d0b-9c61-5b8e2f7a1d01', tipo_identificacion_id: 1, identificacion: '0000000001', razon_social: 'María Cedeño', telefono: '0900000001', correo: 'maria@correo.test', direccion: 'Quevedo', tarifa_id: 1, activo: true, fecha_creacion: '2026-12-01T10:00:00-05:00' }
];

export const equipos = [
  { equipo_id: 1, uuid: '8d2a6c10-1f3b-4e75-8a92-c47d0e5b6f02', cliente_id: 1, tipo_equipo_id: 1, marca_id: 1, modelo: '250 G8', serie: null, activo: true, fecha_creacion: '2026-12-24T09:30:00-05:00' }
];

export const ordenesreparacion = [
  { orden_reparacion_id: 1, uuid: 'b61e9f34-2c58-4a07-b3d9-0f8a7c6e5d03', numero: 'OR-000174', equipo_id: 1, cliente_id: 1, tecnico_id: null, dano_reportado: 'No enciende', accesorios: 'Cargador', observaciones: null, diagnostico: null, costo_estimado: null, fecha_ingreso: '2026-12-24T09:30:00-05:00', fecha_entrega_estimada: null, dias_garantia: 90, orden_garantia_id: null, pdf_ingreso_archivo_id: null, usuario_id: 1 }
];

export const historialestadosorden = [
  { historial_estado_orden_id: 1, orden_reparacion_id: 1, estado_orden_id: 1, fecha_hora: '2026-12-24T09:30:00-05:00', usuario_id: 1, observacion: null }
];

export const detalleorden = [
  { detalle_orden_id: 1, orden_reparacion_id: 1, producto_id: 1, cantidad: 1, precio_unitario: 11500 }
];

export const productos = [
  { producto_id: 1, uuid: '57c0d8e2-9b14-4f6a-a1e3-6d2b8f9c0a04', codigo: 'A0001', nombre: 'Teclado para laptop', categoria_producto_id: 1, marca_id: 1, tipo_iva_id: 1, calidad_repuesto: 'generico', precio_compra: null, stock_minimo: 2, activo: true }
];

export const preciosproducto = [
  { producto_id: 1, tarifa_id: 1, precio: 11500 }
];

export const movimientosinventario = [
  { movimiento_inventario_id: 1, producto_id: 1, tipo: 'entrada', motivo: 'inicial', cantidad: 5, costo_unitario: null, factura_id: null, compra_id: null, orden_reparacion_id: null, observacion: null, fecha_hora: '2026-12-01T08:00:00-05:00', usuario_id: 1 }
];

export const facturas = [
  { factura_id: 1, uuid: 'e93b7a45-6d02-4c8f-8e57-1a4c9d0f2b05', numero: 'FAC-000054', cliente_id: 1, cliente_identificacion: '0000000001', cliente_razon_social: 'María Cedeño', cliente_direccion: 'Quevedo', orden_reparacion_id: 1, proforma_id: null, fecha_emision: '2026-12-24T16:00:00-05:00', subtotal_sin_iva: 10000, total_descuento: 0, total_iva: 1500, total: 11500, fecha_anulacion: null, motivo_anulacion: null, usuario_anulacion_id: null, pdf_archivo_id: null, usuario_id: 1 }
];

export const detallefactura = [
  { detalle_factura_id: 1, factura_id: 1, producto_id: 1, tarifa_id: 1, descripcion: 'Teclado para laptop', cantidad: 1, precio_unitario: 11500, descuento: 0, porcentaje_iva: 15, costo_unitario: null }
];

export const sesionescaja = [
  { sesion_caja_id: 1, uuid: '0a7f4e61-3b95-4d2c-9f18-e5c6b7a8d906', usuario_apertura_id: 1, fecha_apertura: '2026-12-24T08:00:00-05:00', base_inicial: 20000, usuario_cierre_id: null, fecha_cierre: null, monto_contado_cierre: null }
];

export const movimientoscaja = [
  { movimiento_caja_id: 1, sesion_caja_id: 1, tipo: 'ingreso', metodo_pago_id: 1, monto: 11500, concepto: null, factura_id: 1, compra_id: null, fecha_hora: '2026-12-24T16:00:00-05:00', usuario_id: 1 }
];
```

Los módulos que no aparecen siguen las mismas reglas con las columnas de [entidades.md](entidades.md).

## Qué ya está en la app

| Archivo | Arrays |
|---|---|
| `catalogos.js` | Todos |
| `clientes.js` | `clientes` |
| `equipos.js` | `equipos`, `ordenesreparacion`, `historialestadosorden` |
| `productos.js` | `productos`, `preciosproducto`, `movimientosinventario` |
| `facturas.js` | `facturas`, `detallefactura` |
| `caja.js` | `sesionescaja`, `movimientoscaja` |
| `usuarios.js` | `usuarios`, `roles` |

- `usuarios` lleva `clave` en lugar de `hash_contrasena`, solo durante el avance.
- Los cobros de ejemplo en `movimientoscaja` llevan el `factura_id` de su factura. Al cambiar uno, el total y lo abonado deben seguir cuadrando: lo revisa `pruebas.mjs`.
- `agregarFactura` guarda la factura, sus líneas y la salida de inventario; los servicios no mueven stock. `anularFactura` devuelve las unidades. El cobro y la devolución se registran aparte, con `agregarMovimiento`.
- `ventas.js` no es una tabla: `elegidos` guarda los productos de la venta en curso hasta cobrarla. El que viene de una orden lleva su `precio` acordado y su `orden_reparacion_id`, que pasa a la factura.
- Mientras no exista `detalleorden`, una orden se cobra en una sola línea: «Reparación de equipo» (`S0006`) a su `costo_estimado`, o «Diagnóstico» (`S0001`) si el cliente no la aprobó.
- Lo que se registra en Clientes, Equipos, Facturas, Productos y Caja se guarda en `sessionStorage` con `guardado.js` y dura hasta cerrar la pestaña. Los cambios se hacen con las funciones de cada archivo (`agregarCliente`, `agregarOrden`, `cerrarCaja`), no editando los arrays desde la vista.
- `agregarOrden` crea la orden con su primer estado, «Recibido», y copia `dias_garantia` del tipo de equipo. El número de órdenes y facturas sale del id, con `numeroDocumento`, hasta que exista `secuencias`.
- Una fila nueva toma su id de `siguienteId` y su uuid de `nuevoUuid`. Contar las filas no sirve: los id del historial tienen saltos.
- Las órdenes 1 a 159 son relleno generado al inicio de `equipos.js`, para que el panel cuente 166 de verdad.
- Los demás archivos se crean con su pantalla.
