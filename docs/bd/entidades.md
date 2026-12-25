# Modelo de datos

PostgreSQL, 37 tablas. Los motivos de cada decisión (D-xxx) están en [decisiones.md](decisiones.md).

## Alcance

- Ecuador, un solo local y una sola caja.
- IVA general del 15 %, configurable. Los precios de venta incluyen IVA.
- Las facturas son comprobantes internos, no electrónicos del SRI.
- Facturas y órdenes se envían en PDF con Gmail API, desde el correo del negocio.
- No hay registro público: el administrador crea las cuentas y restablece las contraseñas.

## Convenciones

- `IDENTITY` = `BIGINT GENERATED ALWAYS AS IDENTITY`.
- **Clave:** PK, FK, UQ (único).
- `uuid` = `UUID NOT NULL DEFAULT gen_random_uuid()`: es lo que sale en las URL y en la API. La PK `BIGINT` queda para las relaciones (D-029).
- **UQ en `nombre`, y en `nombre_usuario` y `correo` de usuario:** índice sobre `lower(trim(...))` (D-035).
- **Costos unitarios** con 4 decimales; precios y totales con 2 (D-033).
- Las líneas de facturas y compras no se borran en cascada: el documento se anula, no se elimina (D-030).

## Resumen

| Grupo | Tablas |
|---|---|
| Catálogos | `tbtiposidentificacion`, `tbtiposiva`, `tbmetodospago`, `tbmarcas`, `tbcategoriasproducto`, `tbtarifas`, `tbtiposequipo`, `tbestadosorden` |
| Seguridad | `tbusuarios`, `tbroles`, `tbpermisos`, `tbrolespermisos`, `tbsesiones`, `tbrefreshtokens` |
| Clientes y proveedores | `tbclientes`, `tbproveedores` |
| Servicio técnico | `tbequipos`, `tbordenesreparacion`, `tbdetalleorden`, `tbhistorialestadosorden`, `tbordenesarchivos` |
| Productos e inventario | `tbproductos`, `tbpreciosproducto`, `tbproductosarchivos`, `tbmovimientosinventario`, `tbcompras`, `tbdetallecompra` |
| Ventas | `tbproformas`, `tbdetalleproforma`, `tbfacturas`, `tbdetallefactura` |
| Caja | `tbsesionescaja`, `tbmovimientoscaja` |
| Archivos y correo | `tbarchivos`, `tbenvioscorreo` |
| Configuración | `tbconfiguracion`, `tbsecuencias` |

## Tablas que no se crean

| Tabla | Motivo |
|---|---|
| `empleados` | Son los registros de `tbusuarios` (D-014) |
| `cuentas_por_cobrar` | Son las facturas con saldo (D-009) |
| `abonos` | Son los `tbmovimientoscaja` con `factura_id` (D-009) |
| `inventario_equipos` | Es una consulta sobre órdenes y equipos |
| `cajas` | Hay una sola caja |
| `documentos` (proforma y factura juntas) | Ciclos de vida distintos (D-013) |
| `archivos_vinculos` (tabla + id genérico) | Sin FK reales (D-024) |
| `tokens_recuperacion` | No hay recuperación de contraseña |
| `cuentas_por_pagar` | Las compras se pagan desde la caja (D-026) |

---

# Catálogos

## tbtiposidentificacion

Tipos de documento de clientes y proveedores. `codigo_sri` queda nulo mientras las facturas sean internas.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| tipo_identificacion_id | IDENTITY | PK | No | Identificador |
| codigo | VARCHAR(20) | UQ | No | Valor fijo que usa el programa: `cedula`, `ruc`, `pasaporte`, `consumidor_final` |
| nombre | VARCHAR(30) | UQ | No | Cédula, RUC, Pasaporte, Consumidor final |
| codigo_sri | VARCHAR(2) | | Sí | Código oficial, para el futuro |
| activo | BOOLEAN | | No | Si aparece en la lista |

## tbtiposiva

Tarifas de IVA de los productos. Las líneas de factura y proforma copian el porcentaje al emitir (D-018).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| tipo_iva_id | IDENTITY | PK | No | Identificador |
| nombre | VARCHAR(30) | UQ | No | IVA 0 %, IVA 15 % |
| porcentaje | NUMERIC(5,2) | | No | 0.00, 15.00 |
| codigo_sri | VARCHAR(4) | | Sí | Código oficial, para el futuro |
| activo | BOOLEAN | | No | Si se puede asignar |

## tbmetodospago

Formas de cobro y pago. «Crédito» no es un método: es una factura con saldo (D-009). `es_efectivo` define qué entra en el arqueo (D-036).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| metodo_pago_id | IDENTITY | PK | No | Identificador |
| nombre | VARCHAR(40) | UQ | No | Efectivo, Transferencia, Tarjeta |
| es_efectivo | BOOLEAN | | No | Si cuenta para el arqueo de caja |
| activo | BOOLEAN | | No | Si aparece en la lista |

## tbmarcas

Una sola lista para productos y equipos. OEM no es una marca (D-022). El color y el modelo van en el nombre del producto o en el modelo del equipo.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| marca_id | IDENTITY | PK | No | Identificador |
| nombre | VARCHAR(60) | UQ | No | HP, Lenovo, Sony, Genius… |
| activo | BOOLEAN | | No | Si aparece en la lista |

## tbcategoriasproducto

Clasifica los productos y decide si llevan stock (D-021). Cambiar `es_servicio` afecta a todos los productos de la categoría.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| categoria_producto_id | IDENTITY | PK | No | Identificador |
| nombre | VARCHAR(60) | UQ | No | Accesorio, Repuesto, Servicio… |
| es_servicio | BOOLEAN | | No | Sus productos no llevan stock |
| activo | BOOLEAN | | No | Si aparece en la lista |

## tbtarifas

Tipos de precio configurables (D-011).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| tarifa_id | IDENTITY | PK | No | Identificador |
| nombre | VARCHAR(40) | UQ | No | Público, Técnico, Mayorista |
| es_predeterminada | BOOLEAN | | No | La que usan proformas y clientes nuevos (Público) |
| activo | BOOLEAN | | No | Si aparece en la lista |

## tbtiposequipo

Tipos de equipo que recibe el taller, con su garantía por defecto (D-015).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| tipo_equipo_id | IDENTITY | PK | No | Identificador |
| nombre | VARCHAR(60) | UQ | No | Laptop, PlayStation… |
| dias_garantia | SMALLINT | | No | Garantía por defecto (p. ej. 90) |
| activo | BOOLEAN | | No | Si aparece en la lista |

## tbestadosorden

- `codigo` es lo que compara el programa; el nombre visible se puede cambiar (D-034).
- **Flujo:** Recibido → En diagnóstico → Esperando aprobación → En reparación → Reparado → Entregado. Si el cliente rechaza el presupuesto: Esperando aprobación → No aprobado → Entregado.
- **No aprobado:** se cobra solo el diagnóstico. No es final, porque falta devolver el equipo. Al registrarlo, `tbordenesreparacion.dias_garantia` pasa a 0.
- **Abandonado:** equipo sin retirar en 90 días. Se marca a mano desde Reparado o No aprobado; el sistema solo avisa.
- **Anulada:** orden creada por error. Si tiene una factura vigente, primero se anula la factura.

| orden | codigo | nombre | es_final | inicia_garantia |
|---|---|---|---|---|
| 1 | `recibido` | Recibido | No | No |
| 2 | `en_diagnostico` | En diagnóstico | No | No |
| 3 | `esperando_aprobacion` | Esperando aprobación | No | No |
| 4 | `no_aprobado` | No aprobado | No | No |
| 5 | `en_reparacion` | En reparación | No | No |
| 6 | `reparado` | Reparado | No | No |
| 7 | `entregado` | Entregado | Sí | Sí |
| 8 | `abandonado` | Abandonado | Sí | No |
| 9 | `anulada` | Anulada | Sí | No |

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| estado_orden_id | IDENTITY | PK | No | Identificador |
| codigo | VARCHAR(20) | UQ | No | Valor fijo que usa el programa |
| nombre | VARCHAR(40) | UQ | No | Texto visible |
| orden | SMALLINT | UQ | No | Posición en listas (1 a 9) |
| es_final | BOOLEAN | | No | Cierra la orden (Entregado, Abandonado, Anulada) |
| inicia_garantia | BOOLEAN | | No | La garantía empieza en este estado (Entregado) |

---

# Seguridad

## tbusuarios

Empleados que inician sesión, con usuario o correo (D-014).

- `correo` puede faltar. `nombre_usuario` no lleva `@` (`CHECK`), para no confundirse con el correo de otro (D-035).
- `intentos_fallidos` y `bloqueado_hasta` frenan la fuerza bruta en el login.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| usuario_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| nombre_completo | VARCHAR(150) | | No | Nombre del empleado |
| nombre_usuario | VARCHAR(50) | UQ | No | Usuario de acceso |
| correo | VARCHAR(150) | UQ | Sí | Correo, también para iniciar sesión |
| hash_contrasena | VARCHAR(255) | | No | Hash de la contraseña |
| rol_id | BIGINT | FK | No | Rol |
| intentos_fallidos | SMALLINT | | No | Intentos fallidos seguidos |
| bloqueado_hasta | TIMESTAMPTZ | | Sí | Bloqueo temporal tras varios intentos |
| activo | BOOLEAN | | No | Si puede iniciar sesión |
| fecha_creacion | TIMESTAMPTZ | | No | Alta |

## tbroles

Agrupan permisos (D-023).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| rol_id | IDENTITY | PK | No | Identificador |
| nombre | VARCHAR(40) | UQ | No | Administrador, Técnico, Secretario/a |
| descripcion | VARCHAR(200) | | Sí | Para qué sirve el rol |

## tbpermisos

Acciones que se permiten por rol. La lista la define el sistema, una por acción programada; el administrador solo las asigna (D-023).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| permiso_id | IDENTITY | PK | No | Identificador |
| codigo | VARCHAR(80) | UQ | No | `modulo.accion`, p. ej. `facturas.anular` |
| modulo | VARCHAR(40) | | No | Caja, Ventas, Inventario… |
| descripcion | VARCHAR(200) | | No | Texto que ve el administrador |

## tbrolespermisos

Relación N a N entre `tbroles` y `tbpermisos`.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| rol_id | BIGINT | PK, FK | No | Rol |
| permiso_id | BIGINT | PK, FK | No | Permiso |

## tbsesiones

Un registro por inicio de sesión y dispositivo; permite cerrar una o todas (D-025). Los access tokens (JWT) no se guardan.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| sesion_id | IDENTITY | PK | No | Identificador |
| usuario_id | BIGINT | FK | No | Usuario |
| fecha_inicio | TIMESTAMPTZ | | No | Inicio de sesión |
| ultima_actividad | TIMESTAMPTZ | | No | Último uso |
| ip | INET | | Sí | Dirección IP |
| user_agent | VARCHAR(300) | | Sí | Navegador o dispositivo |
| expira_en | TIMESTAMPTZ | | No | Caducidad absoluta |
| revocada_en | TIMESTAMPTZ | | Sí | Cierre de sesión o revocación |

## tbrefreshtokens

Tokens de renovación con rotación: cada uso emite uno nuevo y marca el anterior. Si se reutiliza uno ya usado, se revoca la sesión (D-025). Se guarda el hash, nunca el token.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| refresh_token_id | IDENTITY | PK | No | Identificador |
| sesion_id | BIGINT | FK | No | Sesión a la que pertenece |
| hash_token | CHAR(64) | UQ | No | SHA-256 del token |
| emitido_en | TIMESTAMPTZ | | No | Emisión |
| expira_en | TIMESTAMPTZ | | No | Caducidad |
| usado_en | TIMESTAMPTZ | | Sí | Cuándo se rotó |
| reemplazado_por_id | BIGINT | FK | Sí | Token que lo sustituyó |
| revocado_en | TIMESTAMPTZ | | Sí | Revocación |

---

# Clientes y proveedores

## tbclientes

Personas y empresas a las que se vende o se repara.

- «Consumidor final» es un cliente más, con su tipo de identificación.
- `tarifa_id` se puede cambiar en cada venta.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| cliente_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| tipo_identificacion_id | BIGINT | FK | No | Cédula, RUC, Pasaporte, Consumidor final |
| identificacion | VARCHAR(20) | UQ | No | Número |
| razon_social | VARCHAR(200) | | No | Nombre o razón social |
| telefono | VARCHAR(20) | | Sí | Teléfono |
| correo | VARCHAR(150) | | Sí | Para enviar facturas y órdenes |
| direccion | VARCHAR(250) | | Sí | Dirección |
| tarifa_id | BIGINT | FK | No | Tarifa por defecto |
| activo | BOOLEAN | | No | Borrado lógico |
| fecha_creacion | TIMESTAMPTZ | | No | Alta |

## tbproveedores

A quién se compra mercadería y repuestos. Quien también sea cliente se registra en las dos tablas.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| proveedor_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| tipo_identificacion_id | BIGINT | FK | No | RUC, Cédula… |
| identificacion | VARCHAR(20) | UQ | No | Número |
| razon_social | VARCHAR(200) | | No | Nombre |
| telefono | VARCHAR(20) | | Sí | Teléfono |
| correo | VARCHAR(150) | | Sí | Correo |
| direccion | VARCHAR(250) | | Sí | Dirección |
| activo | BOOLEAN | | No | Borrado lógico |

---

# Servicio técnico

## tbequipos

Cada aparato físico, registrado una sola vez aunque vuelva (D-006).

- `cliente_id` es el propietario; quien lo trae va en la orden (D-017).
- `serie` puede faltar, así que no es única.
- Un equipo con órdenes no se borra: se desactiva (D-034).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| equipo_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| cliente_id | BIGINT | FK | No | Propietario |
| tipo_equipo_id | BIGINT | FK | No | Tipo |
| marca_id | BIGINT | FK | Sí | Marca |
| modelo | VARCHAR(120) | | Sí | Modelo |
| serie | VARCHAR(80) | | Sí | Número de serie |
| activo | BOOLEAN | | No | Borrado lógico |
| fecha_creacion | TIMESTAMPTZ | | No | Alta |

## tbordenesreparacion

Cada ingreso de un equipo al taller.

- `cliente_id` es quien trae el equipo y responde por la orden. La factura puede ir a otro cliente (D-017).
- El estado actual y las fechas de reparación y entrega salen de `tbhistorialestadosorden` (D-016).
- `dias_garantia` se copia del tipo de equipo al crear la orden. Fin de garantía = fecha de Entregado + `dias_garantia` (D-015).
- `orden_garantia_id` enlaza con la orden original y no puede ser la misma orden (`CHECK`, D-038).
- Tiene una factura vigente como máximo; si se anula, se puede facturar de nuevo (D-030).
- El diagnóstico se cobra como un producto de categoría Servicio, aunque el cliente no repare el equipo.
- Se anula pasándola al estado Anulada; no se borra (D-034).
- `numero` sale de `tbsecuencias` (D-037).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| orden_reparacion_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| numero | VARCHAR(20) | UQ | No | `OR-000029` |
| equipo_id | BIGINT | FK | No | Equipo |
| cliente_id | BIGINT | FK | No | Quien trae el equipo |
| tecnico_id | BIGINT | FK | Sí | Técnico asignado (`tbusuarios`) |
| dano_reportado | TEXT | | No | Falla que indica el cliente |
| accesorios | VARCHAR(250) | | Sí | Accesorios recibidos |
| observaciones | TEXT | | Sí | Estado físico y notas |
| diagnostico | TEXT | | Sí | Diagnóstico técnico |
| costo_estimado | NUMERIC(12,2) | | Sí | Presupuesto para el cliente |
| fecha_ingreso | TIMESTAMPTZ | | No | Recepción |
| fecha_entrega_estimada | DATE | | Sí | Fecha prometida |
| dias_garantia | SMALLINT | | No | Copiado del tipo de equipo |
| orden_garantia_id | BIGINT | FK | Sí | Orden original, si es por garantía |
| pdf_ingreso_archivo_id | BIGINT | FK | Sí | PDF de la orden de ingreso |
| usuario_id | BIGINT | FK | No | Quién la registró |

## tbdetalleorden

Repuestos y servicios de una orden: lo que se presupuesta, se usa y se factura (D-031).

- La pieza sale del inventario al **usarse**, no al presupuestarse: salida con motivo `reparacion`. Si no se usa, vuelve como entrada con el mismo motivo.
- Al facturar, las líneas se copian a `tbdetallefactura` sin descontar otra vez. Al anular esa factura, las piezas no vuelven al inventario.
- Un servicio que incluye una pieza son dos líneas: el servicio y la pieza.
- En garantía, las líneas llevan precio 0.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| detalle_orden_id | IDENTITY | PK | No | Identificador |
| orden_reparacion_id | BIGINT | FK | No | Orden |
| producto_id | BIGINT | FK | No | Repuesto o servicio |
| cantidad | INTEGER | | No | Mayor que 0 |
| precio_unitario | NUMERIC(12,2) | | No | Precio con IVA acordado |

## tbhistorialestadosorden

Cada cambio de estado de una orden (D-016). El primer registro, «Recibido», se crea en la misma transacción que la orden. El estado actual es el último por fecha y luego por id.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| historial_estado_orden_id | IDENTITY | PK | No | Identificador |
| orden_reparacion_id | BIGINT | FK | No | Orden |
| estado_orden_id | BIGINT | FK | No | Nuevo estado |
| fecha_hora | TIMESTAMPTZ | | No | Cuándo |
| usuario_id | BIGINT | FK | No | Quién |
| observacion | VARCHAR(250) | | Sí | Motivo o nota |

## tbordenesarchivos

Fotos del equipo al recibirlo. Prueban su estado ante un reclamo de garantía.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| orden_reparacion_id | BIGINT | PK, FK | No | Orden |
| archivo_id | BIGINT | PK, FK | No | Foto |
| descripcion | VARCHAR(150) | | Sí | "Golpe en esquina", "pantalla rota"… |

---

# Productos e inventario

## tbproductos

Lo que se vende: productos físicos y servicios.

- La categoría decide si lleva stock (D-021). El stock se calcula desde `tbmovimientosinventario` (D-010).
- `precio_compra` es el costo actual: se actualiza con cada compra y es editable. Nulo = sin registrar; 0 = gratis (D-033).
- `calidad_repuesto` aplica solo a repuestos (D-022).
- El producto «Diagnóstico», de categoría Servicio, debe existir desde el inicio.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| producto_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| codigo | VARCHAR(30) | UQ | No | `A0071` |
| nombre | VARCHAR(200) | | No | Nombre |
| categoria_producto_id | BIGINT | FK | No | Categoría |
| marca_id | BIGINT | FK | Sí | Marca |
| tipo_iva_id | BIGINT | FK | No | IVA aplicable |
| calidad_repuesto | VARCHAR(10) | | Sí | `original`, `oem`, `generico` (CHECK) |
| precio_compra | NUMERIC(12,4) | | Sí | Costo actual; vacío si no se conoce |
| stock_minimo | INTEGER | | No | Umbral de stock bajo |
| activo | BOOLEAN | | No | Borrado lógico |

## tbpreciosproducto

Precio de cada producto por tarifa (D-011). Si falta una tarifa, se usa Público.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| producto_id | BIGINT | PK, FK | No | Producto |
| tarifa_id | BIGINT | PK, FK | No | Tarifa |
| precio | NUMERIC(12,2) | | No | Precio con IVA incluido |

## tbproductosarchivos

Imágenes de cada producto (D-024).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| producto_id | BIGINT | PK, FK | No | Producto |
| archivo_id | BIGINT | PK, FK | No | Imagen |
| posicion | SMALLINT | | No | Orden de las imágenes |
| es_principal | BOOLEAN | | No | Imagen que se muestra en listas; una sola por producto (D-038) |

## tbmovimientosinventario

Cada entrada o salida de unidades. Es el origen del stock (D-010).

- Como máximo un origen: factura, compra u orden (`CHECK`).
- Al anular una factura vuelven solo las unidades que salieron con ella. Las usadas en una orden no vuelven (D-031).
- Un `CHECK` valida cada motivo (D-038):

| Motivo | Tipo | Origen obligatorio |
|---|---|---|
| `inicial` | entrada | |
| `compra` | entrada | `compra_id` |
| `venta` | salida | `factura_id` |
| `reparacion` | entrada o salida | `orden_reparacion_id` |
| `anulacion` | entrada o salida | `factura_id` o `compra_id` |
| `dano` | salida | |
| `ajuste`, `devolucion` | entrada o salida | |

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| movimiento_inventario_id | IDENTITY | PK | No | Identificador |
| producto_id | BIGINT | FK | No | Producto |
| tipo | VARCHAR(10) | | No | `entrada` o `salida` (CHECK) |
| motivo | VARCHAR(20) | | No | `compra`, `venta`, `reparacion`, `ajuste`, `devolucion`, `dano`, `inicial`, `anulacion` (CHECK) |
| cantidad | INTEGER | | No | Mayor que 0 |
| costo_unitario | NUMERIC(12,4) | | Sí | Costo en entradas |
| factura_id | BIGINT | FK | Sí | Factura que originó la salida |
| compra_id | BIGINT | FK | Sí | Compra que originó la entrada |
| orden_reparacion_id | BIGINT | FK | Sí | Orden donde se usó la pieza |
| observacion | VARCHAR(250) | | Sí | Detalle del ajuste |
| fecha_hora | TIMESTAMPTZ | | No | Cuándo |
| usuario_id | BIGINT | FK | No | Quién |

## tbcompras

Compras a proveedores: origen de las entradas de inventario y del costo (D-020).

- Los totales se calculan desde `tbdetallecompra`.
- El pago son uno o varios egresos de caja con `compra_id` (D-026).
- Se anula, no se borra: fecha, motivo y usuario van los tres o ninguno (`CHECK`, D-030).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| compra_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| proveedor_id | BIGINT | FK | No | Proveedor |
| numero_documento | VARCHAR(30) | | Sí | Número de la factura del proveedor |
| fecha_compra | DATE | | No | Fecha del documento |
| observaciones | VARCHAR(250) | | Sí | Notas |
| fecha_anulacion | TIMESTAMPTZ | | Sí | Cuándo se anuló; vacía si está vigente |
| motivo_anulacion | VARCHAR(250) | | Sí | Por qué |
| usuario_anulacion_id | BIGINT | FK | Sí | Quién la anuló |
| usuario_id | BIGINT | FK | No | Quién la registró |
| fecha_registro | TIMESTAMPTZ | | No | Cuándo se registró |

## tbdetallecompra

Líneas de la compra.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| detalle_compra_id | IDENTITY | PK | No | Identificador |
| compra_id | BIGINT | FK | No | Compra |
| producto_id | BIGINT | FK | No | Producto |
| cantidad | INTEGER | | No | Unidades |
| costo_unitario | NUMERIC(12,4) | | No | Costo por unidad |
| porcentaje_iva | NUMERIC(5,2) | | No | IVA de la compra |

---

# Ventas

## tbproformas

Cotización sin valor fiscal que puede convertirse en venta (D-013).

- Usa la tarifa predeterminada y solo productos del catálogo. Al convertirla se respeta el precio cotizado.
- No se guarda su estado. Vencida: ya pasó `fecha_emision + vigencia_dias`. Convertida: hay una factura vigente con su `proforma_id`.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| proforma_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| numero | VARCHAR(20) | UQ | No | `PRO-000002` |
| cliente_id | BIGINT | FK | No | Cliente |
| fecha_emision | TIMESTAMPTZ | | No | Fecha |
| vigencia_dias | SMALLINT | | No | Por defecto 7 |
| observaciones | TEXT | | Sí | Condiciones, alcance |
| pdf_archivo_id | BIGINT | FK | Sí | PDF generado |
| usuario_id | BIGINT | FK | No | Quién la creó |

## tbdetalleproforma

Líneas de la proforma. El descuento también se respeta al convertirla.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| detalle_proforma_id | IDENTITY | PK | No | Identificador |
| proforma_id | BIGINT | FK | No | Proforma |
| producto_id | BIGINT | FK | No | Producto |
| descripcion | VARCHAR(200) | | No | Nombre del producto al cotizar |
| cantidad | INTEGER | | No | Cantidad |
| precio_unitario | NUMERIC(12,2) | | No | Precio con IVA al cotizar |
| descuento | NUMERIC(12,2) | | No | Descuento de la línea (0 si no hay); no supera su valor |
| porcentaje_iva | NUMERIC(5,2) | | No | IVA aplicado |

## tbfacturas

Comprobante interno de venta o reparación.

- `cliente_id` es a quien se factura, que puede no ser quien trajo el equipo (D-017).
- La identificación, la razón social y la dirección se copian al emitir: es lo que muestra el documento. `cliente_id` queda como relación (D-032).
- `orden_reparacion_id` y `proforma_id` son únicos solo entre las facturas vigentes (índice parcial, D-030).
- Los totales se guardan al emitir (D-008). `subtotal_sin_iva` ya tiene restado el descuento, y `total = subtotal_sin_iva + total_iva` (`CHECK`, D-038).
- Abonado = ingresos − egresos de la factura. Saldo = total − abonado, o 0 si está anulada (D-036).
- Se anula, no se borra: fecha, motivo y usuario van los tres o ninguno (`CHECK`, D-030).
- `numero` sale de `tbsecuencias` (D-037).
- Para emitir al SRI faltarían: establecimiento, punto de emisión, secuencial, clave de acceso, autorización y estado.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| factura_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| numero | VARCHAR(20) | UQ | No | `FAC-000016` |
| cliente_id | BIGINT | FK | No | A quien se factura |
| cliente_identificacion | VARCHAR(20) | | No | Copia al emitir |
| cliente_razon_social | VARCHAR(200) | | No | Copia al emitir |
| cliente_direccion | VARCHAR(250) | | Sí | Copia al emitir |
| orden_reparacion_id | BIGINT | FK, UQ | Sí | Orden cobrada; única entre las vigentes |
| proforma_id | BIGINT | FK, UQ | Sí | Proforma convertida; única entre las vigentes |
| fecha_emision | TIMESTAMPTZ | | No | Fecha |
| subtotal_sin_iva | NUMERIC(12,2) | | No | Al emitir |
| total_descuento | NUMERIC(12,2) | | No | Al emitir |
| total_iva | NUMERIC(12,2) | | No | Al emitir |
| total | NUMERIC(12,2) | | No | Al emitir |
| fecha_anulacion | TIMESTAMPTZ | | Sí | Cuándo se anuló; vacía si está vigente |
| motivo_anulacion | VARCHAR(250) | | Sí | Por qué |
| usuario_anulacion_id | BIGINT | FK | Sí | Quién la anuló |
| pdf_archivo_id | BIGINT | FK | Sí | PDF emitido |
| usuario_id | BIGINT | FK | No | Quién la emitió |

## tbdetallefactura

Líneas de la factura.

- `descripcion`, `precio_unitario`, `porcentaje_iva` y `costo_unitario` se copian al vender (D-020, D-032).
- `tarifa_id` se elige en cada línea; por defecto, la del cliente.
- El descuento requiere el permiso `ventas.aplicar_descuento` y no supera el máximo de la configuración (D-019).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| detalle_factura_id | IDENTITY | PK | No | Identificador |
| factura_id | BIGINT | FK | No | Factura |
| producto_id | BIGINT | FK | No | Producto o servicio |
| tarifa_id | BIGINT | FK | No | Tarifa aplicada |
| descripcion | VARCHAR(200) | | No | Nombre del producto al vender |
| cantidad | INTEGER | | No | Cantidad |
| precio_unitario | NUMERIC(12,2) | | No | Precio con IVA al vender |
| descuento | NUMERIC(12,2) | | No | Descuento de la línea (0 si no hay); no supera su valor |
| porcentaje_iva | NUMERIC(5,2) | | No | IVA aplicado |
| costo_unitario | NUMERIC(12,4) | | Sí | Costo al vender; vacío si no se conoce |

---

# Caja

## tbsesionescaja

Cada apertura y cierre de la caja.

- El cierre guarda usuario, fecha y efectivo contado, los tres o ninguno (`CHECK`, D-036).
- Efectivo esperado = `base_inicial` + ingresos − egresos con método en efectivo. Se calcula, igual que la diferencia con lo contado.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| sesion_caja_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| usuario_apertura_id | BIGINT | FK | No | Quién abrió |
| fecha_apertura | TIMESTAMPTZ | | No | Apertura |
| base_inicial | NUMERIC(12,2) | | No | Efectivo inicial |
| usuario_cierre_id | BIGINT | FK | Sí | Quién cerró |
| fecha_cierre | TIMESTAMPTZ | | Sí | Nula si está abierta |
| monto_contado_cierre | NUMERIC(12,2) | | Sí | Efectivo contado al cerrar |

## tbmovimientoscaja

Entradas y salidas de dinero. Requieren una caja abierta (D-009).

- Ingreso con `factura_id`: abono. Egreso con `factura_id`: devolución (D-036). Egreso con `compra_id`: pago a proveedor (D-026).
- `factura_id` y `compra_id` no van juntos (`CHECK`).
- Al anular una factura con abonos, la devolución es un egreso enlazado a ella.
- El saldo acumulado se calcula.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| movimiento_caja_id | IDENTITY | PK | No | Identificador |
| sesion_caja_id | BIGINT | FK | No | Apertura de caja |
| tipo | VARCHAR(10) | | No | `ingreso` o `egreso` (CHECK) |
| metodo_pago_id | BIGINT | FK | No | Método |
| monto | NUMERIC(12,2) | | No | Mayor que 0 |
| concepto | VARCHAR(250) | | Sí | Nota libre |
| factura_id | BIGINT | FK | Sí | Factura abonada (o devuelta) |
| compra_id | BIGINT | FK | Sí | Compra pagada |
| fecha_hora | TIMESTAMPTZ | | No | Cuándo |
| usuario_id | BIGINT | FK | No | Quién |

---

# Archivos y correo

## tbarchivos

Registro de cada archivo guardado fuera de la BD (D-024). `hash_sha256` detecta duplicados o alterados.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| archivo_id | IDENTITY | PK | No | Identificador |
| uuid | UUID | UQ | No | Identificador público |
| nombre_original | VARCHAR(255) | | No | Nombre con el que se subió |
| ruta | VARCHAR(500) | UQ | No | Ubicación en el almacenamiento |
| tipo_mime | VARCHAR(100) | | No | `image/jpeg`, `application/pdf` |
| tamano_bytes | BIGINT | | No | Tamaño |
| hash_sha256 | CHAR(64) | | No | Huella del contenido |
| fecha_subida | TIMESTAMPTZ | | No | Cuándo |
| usuario_id | BIGINT | FK | Sí | Quién lo subió; nulo si lo generó el sistema |

**Dónde se usa cada archivo** (todas con FK real):
- `tbproductosarchivos`: imágenes de productos.
- `tbordenesarchivos`: fotos del equipo.
- `tbordenesreparacion.pdf_ingreso_archivo_id`: PDF de la orden de ingreso.
- `tbfacturas.pdf_archivo_id`: PDF de la factura.
- `tbproformas.pdf_archivo_id`: PDF de la proforma.
- `tbenvioscorreo.archivo_id`: adjunto enviado.
- `tbconfiguracion.logo_archivo_id`: logo.

## tbenvioscorreo

Cada envío de una factura u orden por correo, con su resultado. Solo una de `factura_id` y `orden_reparacion_id` va llena (`CHECK`).

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| envio_correo_id | IDENTITY | PK | No | Identificador |
| factura_id | BIGINT | FK | Sí | Factura enviada |
| orden_reparacion_id | BIGINT | FK | Sí | Orden enviada |
| archivo_id | BIGINT | FK | No | PDF adjunto |
| destinatario | VARCHAR(150) | | No | Correo de destino |
| fecha_envio | TIMESTAMPTZ | | No | Cuándo |
| exitoso | BOOLEAN | | No | Resultado |
| error | TEXT | | Sí | Mensaje si falló |
| usuario_id | BIGINT | FK | No | Quién lo envió |

---

# Configuración

## tbconfiguracion

Datos del negocio y parámetros generales, en una sola fila (`CHECK (configuracion_id = 1)`, D-012).

- `descuento_maximo_porcentaje` en 0 significa sin descuentos.
- Las cláusulas no se copian en cada orden.
- Las credenciales de Gmail van en el servidor, no en la BD.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| configuracion_id | SMALLINT | PK | No | Siempre 1 |
| ruc | VARCHAR(13) | | Sí | RUC |
| nombre_comercial | VARCHAR(150) | | No | EDITRONIC |
| razon_social | VARCHAR(200) | | Sí | Razón social legal |
| telefono | VARCHAR(20) | | Sí | Teléfono |
| direccion | VARCHAR(250) | | Sí | Dirección |
| correo | VARCHAR(150) | | Sí | Remitente de facturas |
| tipo_iva_predeterminado_id | BIGINT | FK | No | IVA por defecto |
| descuento_maximo_porcentaje | NUMERIC(5,2) | | No | Tope de descuento |
| logo_archivo_id | BIGINT | FK | Sí | Logo |
| clausulas_servicio | TEXT | | Sí | Condiciones impresas en órdenes |
| color_principal | CHAR(7) | | Sí | `#4524eb` |
| color_secundario | CHAR(7) | | Sí | `#0f172a` |

## tbsecuencias

Último número usado de cada documento (D-037). Se pide en la misma transacción que crea el documento: `UPDATE tbsecuencias SET ultimo = ultimo + 1 WHERE documento = 'factura' RETURNING ultimo`.

| Columna | Tipo | Clave | Nulo | Descripción |
|---|---|---|---|---|
| documento | VARCHAR(20) | PK | No | `orden`, `factura`, `proforma` |
| prefijo | VARCHAR(5) | UQ | No | `OR-`, `FAC-`, `PRO-` |
| ultimo | BIGINT | | No | Último número usado |

---

# Relaciones principales

| Origen (1) | Destino (N) | Mediante |
|---|---|---|
| `tbtiposidentificacion` | `tbclientes`, `tbproveedores` | `tipo_identificacion_id` |
| `tbtarifas` | `tbclientes`, `tbpreciosproducto`, `tbdetallefactura` | `tarifa_id` |
| `tbroles` | `tbusuarios` | `rol_id` |
| `tbroles` ↔ `tbpermisos` | `tbrolespermisos` | N a N |
| `tbusuarios` | `tbsesiones` | `usuario_id` |
| `tbsesiones` | `tbrefreshtokens` | `sesion_id` |
| `tbclientes` | `tbequipos` (propietario), `tbordenesreparacion` (quien trae), `tbfacturas` (a quien se factura), `tbproformas` | `cliente_id` |
| `tbtiposequipo`, `tbmarcas` | `tbequipos` | `tipo_equipo_id`, `marca_id` |
| `tbequipos` | `tbordenesreparacion` | `equipo_id` |
| `tbordenesreparacion` | `tbordenesreparacion` (garantía) | `orden_garantia_id` |
| `tbordenesreparacion` | `tbhistorialestadosorden`, `tbdetalleorden`, `tbmovimientosinventario`, `tbenvioscorreo` | `orden_reparacion_id` |
| `tbestadosorden` | `tbhistorialestadosorden` | `estado_orden_id` |
| `tbordenesreparacion` | `tbfacturas` (0..N, una vigente) | `orden_reparacion_id` |
| `tbproformas` | `tbfacturas` (0..N, una vigente) | `proforma_id` |
| `tbcategoriasproducto`, `tbmarcas`, `tbtiposiva` | `tbproductos` | FK homónimas |
| `tbproductos` | `tbpreciosproducto`, `tbdetalleorden`, `tbdetallefactura`, `tbdetalleproforma`, `tbdetallecompra`, `tbmovimientosinventario` | `producto_id` |
| `tbproveedores` | `tbcompras` | `proveedor_id` |
| `tbcompras` | `tbdetallecompra`, `tbmovimientosinventario`, `tbmovimientoscaja` | `compra_id` |
| `tbfacturas` | `tbdetallefactura`, `tbmovimientoscaja`, `tbmovimientosinventario`, `tbenvioscorreo` | `factura_id` |
| `tbproformas` | `tbdetalleproforma` | `proforma_id` |
| `tbsesionescaja` | `tbmovimientoscaja` | `sesion_caja_id` |
| `tbmetodospago` | `tbmovimientoscaja` | `metodo_pago_id` |
| `tbarchivos` | `tbproductosarchivos`, `tbordenesarchivos`, PDF de órdenes, facturas y proformas, `tbenvioscorreo`, `tbconfiguracion` | `archivo_id` |
| `tbusuarios` | casi todas (quién registró la operación) | `usuario_id` |

---

# Reglas de la aplicación

La base no puede vigilarlas sola. En Django van dentro de una transacción, con la fila bloqueada (`select_for_update`):

- No vender ni usar más de lo que hay en stock: se bloquea el producto.
- No cobrar en una caja cerrada: se bloquea la sesión de caja.
- No abonar más que el saldo: se bloquea la factura.
- Una orden nueva se guarda junto con su primer estado, «Recibido».
- El descuento no supera el máximo de la configuración.
- `tecnico_id` apunta a un usuario con rol Técnico.
- **Redondeo del IVA:** por línea, `base = redondear(valor / 1,15)` e `IVA = valor − base`. Así siempre suma exacto.
