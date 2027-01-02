# Migrar el sistema viejo

Del JSON viejo a Django con PostgreSQL. No se usa en la fase actual.

## Datos personales

- `basevieja.json` está limpio: nombres, cédulas, RUC, teléfonos, correos, direcciones, series y notas dicen `xxxxxxxx`. Conserva la estructura, los montos, las fechas y las relaciones. Es el único que se usa para trabajar.
- `basevieja.ORIGINAL-PRIVADO.json` tiene los datos reales. Solo se abre para migrar, nunca entra en este proyecto y se borra al terminar.
- Antes de migrar conviene exportar de nuevo: el sistema viejo sigue en uso.

## De dónde sale cada tabla

| JSON viejo | Tabla nueva |
|---|---|
| `company` | `tbconfiguracion`. El logo en base64 pasa a archivo y a `tbarchivos` |
| `clients` | `tbclientes`: `cedula` → `identificacion`, `name` → `razon_social` |
| `devices` | Se separa en `tbequipos`, `tbordenesreparacion` y `tbhistorialestadosorden`. `repairedAt` y `deliveredAt` dan las fechas del historial |
| `products` | `tbproductos`, `tbpreciosproducto` y un movimiento `inicial` por producto con stock |
| `sales` y `sales.items` | `tbfacturas` y `tbdetallefactura`. `clientName`, `clientCedula` e `items.name` van a las copias del documento; la dirección se toma del cliente |
| `cash.movements` | `tbmovimientoscaja`, dentro de una sola sesión de caja |
| `proformas` | `tbproformas` y `tbdetalleproforma` |
| `billingClientId`, `serviceClientName`, `serviceClientCedula` | `tbfacturas.cliente_id` (a quien se factura) y `tbordenesreparacion.cliente_id` (quien trae el equipo) |
| `sales.payments` | Nada: cada pago ya está en `cash.movements` |
| `balance`, `amountPaid`, `paymentStatus`, `creditSale`, `validUntil` | Nada: se calculan |

**Orden de carga:** catálogos (con los 9 estados de [entidades.md](entidades.md) y sus códigos), usuarios, configuración, clientes, productos y precios, equipos, órdenes, historial, proformas, facturas, caja, inventario inicial y secuencias.

Los ids viejos son textos (`cli-…`). Se guarda una lista temporal «id viejo → id nuevo» para unir las tablas.

## Lo que está bien

No hay referencias rotas. Los totales, el IVA, los pagos y los saldos de las 53 ventas cuadran. No se repiten códigos de producto, números de orden ni identificaciones.

## Lo que hay que arreglar

| Encontrado | Qué hacer |
|---|---|
| **Ningún registro dice quién lo hizo**, y `usuario_id` es obligatorio | Crear un usuario inactivo «Sistema anterior» |
| 58 marcas de equipos y 27 categorías de producto escritas a mano | Hacer la lista de equivalencias antes de cargar. Algunas marcas incluyen color, línea o modelo (`GENIUS NEGRO`, `WD Green`, `PM-02`): separarlos. 29 productos dicen solo «PRODUCTO» y 8 no tienen categoría: se revisan uno por uno |
| «OEM» guardado como marca | `calidad_repuesto = 'oem'` y marca nula |
| 16 servicios con stock, 3 de ellos en categorías como «FORNATEO» | No crear movimiento: un servicio no lleva stock |
| R001, R002 y R003 son servicios que incluyen un puerto HDMI | Separarlos en servicio y pieza. Su stock (4, 3 y 4) parece ser el de los puertos: confirmarlo con el dueño |
| No existe el producto «Diagnóstico», aunque las cláusulas dicen que se cobra | Crearlo en una categoría de servicio |
| Garantía de 0 días en 170 de 171 equipos, aunque las cláusulas prometen tres meses | Cargar 90 días en las reparaciones entregadas |
| El stock guardado ya tiene restadas las ventas | Cargarlo como `inicial` y **no** crear salidas por las ventas viejas, o se resta dos veces |
| 182 productos con costo 0 | Cargar nulo, no 0 |
| 72 productos sin precio de Técnico y 100 sin Mayorista | No crear la fila. Si falta, se usa Público |
| 2 productos con Mayorista más caro que Técnico | Preguntar al dueño |
| 35 líneas de venta sin tarifa | 28 coinciden con Público; las otras 7 se comparan con Técnico y Mayorista |
| 38 equipos reparados o entregados sin fecha de reparación, y 5 entregados sin fecha de entrega | No inventar la fecha: usar la del estado siguiente o la de ingreso y anotarlo en `observacion` |
| 2 equipos con fecha de entrega que no figuran como entregados | Preguntar al dueño |
| 1 cédula de 10 dígitos que no es válida | Corregir con el cliente |
| 8 clientes con el mismo correo de relleno y 1 correo mal escrito | Cargar nulo |
| 1 teléfono de 24 caracteres (son dos números juntos) | Dejar uno: la columna admite 20 |
| 2 órdenes con más de un equipo | Una orden por equipo, porque cada uno tiene su estado y su garantía |
| La caja nunca se cerró | Cargarla como una sesión, contar el efectivo, cerrarla y empezar de nuevo |
| Fechas como texto (`24/12/2026, 9:30:00 a. m.`) | Convertir con la zona `America/Guayaquil` |
| Últimos números: 173 órdenes, 53 facturas y 2 proformas | Empezar `tbsecuencias` desde ahí, o desde el último que haya ese día |

## Tipos de equipo para empezar

29 de los 171 equipos dicen «Otro», con el tipo real en `customType`; 17 son mandos. Lista propuesta: Laptop, Computadora, PlayStation, Xbox, Impresora, Celular, Tablet, Mando, Proyector, Audífonos, Cámara, Reloj, Parlante inteligente, Componente (placa o tarjeta gráfica).

## Al pasar a Django

- **Usuario propio desde la primera migración.** Cambiar `AUTH_USER_MODEL` después es muy costoso.
- **Django ya trae cinco de estas tablas.** Grupos y permisos hacen lo de `tbroles`, `tbpermisos` y `tbrolespermisos`. Sus sesiones reemplazan a `tbsesiones` y `tbrefreshtokens`, que solo hacen falta si el frontend queda separado y usa JWT. Quedarían 32 tablas de 37.
- **Claves compuestas.** `tbpreciosproducto`, `tbproductosarchivos` y `tbordenesarchivos` llevan un `id` normal y un `UniqueConstraint`: el panel de Django no admite claves de dos columnas.
- **Nombres y restricciones.** Las tablas conservan su nombre con `db_table`. Los `CHECK` y los índices parciales de [entidades.md](entidades.md) van en `Meta.constraints`.
- **Dinero.** El prototipo histórico `app/` usaba centavos enteros y la base `NUMERIC`. Al convertir se redondea: `Math.round(4.35 * 100)`, porque `4.35 * 100` da `434.99999999999994`.
