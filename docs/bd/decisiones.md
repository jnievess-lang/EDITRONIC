# Decisiones de diseño

Decisiones vigentes del modelo de [entidades.md](entidades.md). La numeración es fija; faltan D-001, D-004 y D-027, que trataban del diagrama y del proceso. D-002 a D-028 son del 2 y 3 nov 2026; D-029 a D-038, del 24 dic 2026.

## Pendientes del dueño

| # | Pregunta | Recomendación |
|---|---|---|
| A | ¿El costo de compra se guarda con IVA o sin IVA? | Sin IVA. Compararlo con un precio que sí lo incluye infla la ganancia |
| B | ¿Dónde se anota la clave del equipo? | Campo aparte, cifrado, que se borra al entregar. En `observaciones` saldría en el PDF y en el correo |
| C | ¿Se puede entregar un equipo sin factura? | Sí, pidiendo el motivo |
| D | ¿Se aceptan devoluciones de una parte de la factura? | Si pasa, falta una nota de crédito: hoy solo se anula completa |
| E | ¿Se reciben anticipos antes de facturar? | Si pasa, `tbmovimientoscaja` necesita `orden_reparacion_id` |
| F | ¿Las ventas a crédito tienen fecha límite? | `fecha_vencimiento` en `tbfacturas`, para saber cuáles están vencidas |
| G | ¿Una proforma puede volverse orden de reparación? | Si pasa, `proforma_id` en `tbordenesreparacion` |
| H | ¿Desde cuándo se cuentan los 90 días para dar un equipo por abandonado? | Desde que pasa a Reparado o No aprobado, avisando antes al cliente |
| I | ¿Existe el rol Secretario/a? | El modelo lo incluye, pero la definición del producto solo tiene administrador y técnicos |

## Por revisar al migrar

- **D-018:** ante un cambio de IVA es más simple editar el porcentaje del registro general que crear otro y reasignar los productos. Las facturas viejas no cambian, porque cada línea guarda su copia.
- **D-025:** si el frontend va en el mismo servidor, las sesiones de Django bastan y `tbsesiones` y `tbrefreshtokens` sobran.

---

## Convenciones

### D-002 — Nombres en español
Columnas en `snake_case`, sin tildes ni ñ. Los nombres de tabla y de PK siguen D-028.
- **Descartado:** `PascalCase`, que da problemas de mayúsculas en PostgreSQL.

### D-003 — Importes con `NUMERIC(12,2)`
Prohibido `FLOAT` y `REAL`: acumulan errores de redondeo. Los costos unitarios siguen D-033.
- **Descartado:** centavos en `INTEGER`; es exacto, pero menos legible en la base.

### D-005 — PostgreSQL
`BIGINT GENERATED ALWAYS AS IDENTITY` para PK, `NUMERIC(12,2)` para importes, `TIMESTAMPTZ` para fecha y hora, `DATE`, `VARCHAR(n)` o `TEXT`, y `BOOLEAN`.
- **Descartado:** `SERIAL` (obsoleto); `TIMESTAMP` sin zona (ambiguo si cambia el servidor); `MONEY` (depende de la configuración regional).

### D-007 — Listas de valores como tablas catálogo
Tipos de equipo, estados, métodos de pago, marcas y categorías se administran desde Configuración. Los valores que nunca cambian, como `ingreso` y `egreso`, usan `CHECK`.
- **Descartado:** `ENUM` (cambiar un valor exige cambiar el esquema); texto libre (variantes y errores de escritura).

### D-008 — Los totales no se guardan
Saldos, totales por método y acumulados se calculan. Excepciones: el efectivo contado al cerrar la caja y los totales de la factura, que no cambian después de emitirla.
- **Descartado:** columnas de totales; se desincronizan al corregir o anular un movimiento.

### D-012 — Configuración en una sola fila
`tbconfiguracion` tiene columnas tipadas. Un parámetro nuevo es una columna nueva. Las credenciales van en el servidor.
- **Descartado:** tabla clave-valor (todo es texto, sin validación); valores en el código.

### D-028 — Prefijo `tb` y PK con el nombre de la tabla
Tablas: `tb` + nombre sin guiones bajos (`tbordenesreparacion`). PK: `<tabla_en_singular>_id` (`factura_id`), con el mismo nombre que sus FK. Las tablas con PK compuesta no llevan id propio.

### D-029 — Identificador público UUID
La PK `BIGINT` se usa en las relaciones. Las 11 tablas que salen en una URL o en la API llevan además `uuid` versión 4: usuarios, clientes, proveedores, equipos, órdenes, productos, compras, proformas, facturas, sesiones de caja y archivos.
- **Motivo:** con ids seguidos en la URL se adivinan otros registros y se sabe cuántos hay.
- **Alcance:** no reemplaza la revisión de permisos. Para el registro sin internet, el navegador crea el UUID y la base rechaza el envío repetido.
- **Descartado:** UUID como PK (índices más pesados); versión 7 (revela la fecha de creación); el número visible en la URL (se adivina).

### D-034 — Códigos fijos y borrado lógico de equipos
`codigo` fijo en `tbestadosorden` y `tbtiposidentificacion`, para que el programa los reconozca aunque cambie el nombre. Estados finales Abandonado y Anulada, sin garantía. `activo` en `tbequipos`.
- **Descartado:** columnas de anulación en la orden (el historial ya guarda quién, cuándo y por qué); pasar a Abandonado de forma automática (lo decide una persona).

### D-035 — Nombres únicos sin importar mayúsculas
Índice único sobre `lower(trim(...))` en los nombres de catálogos y roles, y en el usuario y el correo de `tbusuarios`. El nombre de usuario no lleva `@`.
- **Motivo:** un `UNIQUE` normal acepta `HP`, `Hp` y `hp`.
- **Límite:** no evita errores como `xiomi`; la pantalla debe sugerir las marcas que ya existen.
- **Descartado:** `CITEXT` (necesita una extensión y no quita espacios); validarlo solo en la aplicación (falla con dos personas a la vez).

### D-037 — Números de documento en `tbsecuencias`
Guarda el último número de cada documento y se aumenta en la misma transacción que lo crea.
- **Descartado:** buscar el mayor y sumar 1 (se repite si dos personas guardan a la vez); `SEQUENCE` (deja huecos si la operación se cancela).

### D-038 — Validaciones en la base
Cantidades enteras en todas las líneas, y `CHECK` o índices únicos para descuentos, totales, motivos de inventario, imagen principal y órdenes de garantía.
- **Límite:** si se vende por metro o por hora, la cantidad pasa a decimal en las líneas **y** en el inventario.
- **Descartado:** validarlo solo en la aplicación; una carga manual dejaría datos incorrectos.

## Usuarios y permisos

### D-014 — Usuarios y empleados son la misma tabla
`tbusuarios` con un rol de `tbroles`. El administrador es un usuario con rol Administrador. Si algún día hay empleados sin acceso, se separa en dos tablas.
- **Descartado:** `empleados` aparte; administrador guardado aparte (dos formas de iniciar sesión).

### D-023 — Permisos en la base de datos
`tbpermisos` (lista definida por el sistema) y `tbrolespermisos`. El administrador ajusta los roles desde el panel.
- **Descartado:** permisos fijos en el código; permisos por usuario (más difíciles de mantener).

### D-025 — Sesiones y refresh tokens rotativos
`tbsesiones` (una por dispositivo) y `tbrefreshtokens` (rotación con detección de reutilización). Los access tokens no se guardan. Permite cerrar todas las sesiones y cortar el acceso al instante.
- **Descartado:** solo JWT sin tablas (no se puede revocar); un único refresh token por sesión (no detecta robo).

## Servicio técnico

### D-006 — Equipo y orden separados
`tbequipos` guarda el aparato y `tbordenesreparacion` cada ingreso al taller. Al registrar una orden se busca primero si el equipo ya existe.
- **Descartado:** una sola tabla; repite marca, modelo y serie en cada visita y no da historial por equipo.

### D-015 — Garantía por tipo de equipo
`tbtiposequipo.dias_garantia` se copia a la orden al crearla. Por defecto 90 días, los tres meses que prometen las cláusulas. Una orden por garantía enlaza con la original.
- **Descartado:** fecha de fin guardada (es un dato calculado); leerla solo del tipo (un cambio alteraría garantías ya dadas).

### D-016 — Estado actual calculado desde el historial
`tbhistorialestadosorden` registra quién y cuándo cambió cada estado. La orden no tiene columna de estado.
- **Descartado:** guardar también el estado en la orden; dos fuentes que pueden no coincidir.

### D-017 — Propietario, quien trae y a quien se factura
`tbequipos.cliente_id`, `tbordenesreparacion.cliente_id` y `tbfacturas.cliente_id`. Casi siempre son el mismo cliente, y la aplicación lo propone por defecto.

### D-031 — Repuestos y servicios en `tbdetalleorden`
La pieza sale del inventario al usarse, con motivo `reparacion`. Al facturar se copian las líneas sin descontar otra vez, y al anular esa factura no vuelven.
- **Motivo:** una reparación por garantía no se factura, y su repuesto nunca se descontaba.
- **Descartado:** facturas de $0 en las garantías (no son ventas); anotar los repuestos en el diagnóstico (texto que no se puede descontar).

## Productos e inventario

### D-010 — Stock calculado desde los movimientos
Stock = entradas − salidas de `tbmovimientosinventario`. Si la consulta fuera lenta, se añade una columna mantenida por la base.
- **Descartado:** columna `stock` editable; no deja rastro de los cambios.

### D-011 — Precios por tarifa en tabla aparte
`tbtarifas` y `tbpreciosproducto`. Una tarifa nueva no cambia la estructura.
- **Descartado:** una columna por tarifa en `tbproductos`.

### D-018 — IVA por producto
`tbproductos.tipo_iva_id`, porque hay productos con 0 % y con 15 %. La configuración guarda el predeterminado y las líneas copian el porcentaje.
- **Descartado:** porcentaje en cada producto; un cambio de tarifa obliga a editarlos todos.

### D-020 — Compras como origen del costo
Cada compra genera entradas de inventario y actualiza `tbproductos.precio_compra`. Cada línea vendida copia el costo, así la ganancia de una venta no cambia con el tiempo. Es una aproximación si el stock se compró a precios distintos.
- **Descartado:** calcular la ganancia con el costo actual.

### D-021 — El servicio se define en la categoría
`tbcategoriasproducto.es_servicio`. Sus productos no mueven inventario.
- **Descartado:** `es_servicio` en cada producto; puede contradecir a su categoría.

### D-022 — OEM es una calidad, no una marca
`tbproductos.calidad_repuesto`: `original`, `oem` o `generico`. La marca es la del fabricante, si se conoce.
- **Descartado:** categorías «Repuesto OEM» y «Repuesto original»; multiplican las categorías.

### D-033 — Costos con 4 decimales y nulo si no se conocen
`precio_compra` y `costo_unitario` usan `NUMERIC(12,4)`. En productos y líneas de factura, nulo es «sin registrar» y 0 es «gratis».
- **Motivo:** con 2 decimales, una caja de 100 tornillos por $3,50 guarda $0,04 cada uno y suma $4,00.
- **Consecuencia:** los reportes separan las ventas sin costo, en lugar de mostrar una ganancia del 100 %.

## Ventas y caja

### D-009 — Los abonos son movimientos de caja
Un abono es un ingreso en `tbmovimientoscaja` con `factura_id`. No hay tabla de cuentas por cobrar ni método «Crédito»: es una factura con saldo. Todo cobro necesita la caja abierta, también por transferencia. La fórmula del saldo está en D-036.
- **Descartado:** tabla `abonos`; el mismo pago quedaría en dos tablas.

### D-013 — Proformas separadas de facturas
Al convertir una proforma, la factura guarda `proforma_id`.
- **Descartado:** una tabla `documentos` con tipo; mezcla un documento con abonos y anulación con uno que solo vence.

### D-019 — Descuentos por línea
`descuento` es un importe en cada línea, con tope en la configuración y permiso `ventas.aplicar_descuento`.
- **Descartado:** descuento en la cabecera; no se sabe qué producto se rebajó.

### D-026 — Pagos a proveedores como egresos de caja
Un pago es un egreso con `compra_id`. Si aparecen compras a crédito, el saldo se calcula como total − egresos, sin tabla nueva.
- **Descartado:** tablas `pagos_proveedores` y `cuentas_por_pagar`.

### D-030 — Anulación completa y una sola factura vigente
`fecha_anulacion`, `motivo_anulacion` y `usuario_anulacion_id` van los tres o ninguno, en facturas y compras. `orden_reparacion_id` y `proforma_id` son únicos solo entre las facturas vigentes: si una se anula, la orden se puede facturar de nuevo.
- **Descartado:** columna `anulada` junto a la fecha (pueden contradecirse); quitar el vínculo con la orden al anular (se pierde el historial).

### D-032 — Copias en el documento emitido
La factura copia la identificación, la razón social y la dirección del cliente. Cada línea de factura y de proforma copia el nombre del producto. Las FK quedan para buscar y sumar.
- **Motivo:** al renombrar un producto o corregir un cliente cambiaban las facturas viejas.
- **Descartado:** depender del PDF guardado; puede faltar y no se puede consultar.

### D-036 — Arqueo de caja y saldo con devoluciones
`tbmetodospago.es_efectivo` define el efectivo esperado. El cierre guarda fecha, usuario y monto, los tres o ninguno. Abonado = ingresos − egresos de la factura; saldo = total − abonado, o 0 si está anulada.
- **Descartado:** reconocer el efectivo por su nombre (falla si se cambia); guardar el efectivo esperado (es calculado, D-008).

## Archivos

### D-024 — Archivos fuera de la base, con una FK por uso
`tbarchivos` guarda nombre y ruta. El uso se registra en `tbproductosarchivos`, `tbordenesarchivos` y columnas `*_archivo_id` para PDF y logo.
- **Descartado:** base64 en la base; tabla genérica `archivos_vinculos(tabla, registro_id)`, que no admite FK.
