"""Ventas y cobro de órdenes. Los precios y existencias se validan en el servidor."""
from django.utils import timezone
from . import models as m
from .clientes import exigir, obtener, texto
from .caja import numero, serializar, Regla
from .equipos import siguiente, estado_actual, aprobada, registrar_estado, SIGUIENTES

def caja_abierta():
    caja = m.SesionCaja.objects.filter(fecha_cierre__isnull=True).first()
    exigir(caja is not None, 'Primero debes abrir la caja.')
    return caja

def metodo_pago(valor):
    return obtener(m.MetodoPago, valor, activo=True)

def movimiento(caja, tipo, metodo, monto, concepto, usuario, factura=None):
    return m.MovimientoCaja.objects.create(sesion_caja=caja, tipo=tipo, metodo_pago=metodo,
        monto=monto, concepto=concepto, factura=factura, fecha_hora=timezone.now(), usuario=usuario)

def vigencia(orden):
    return m.Factura.objects.filter(orden_reparacion=orden, fecha_anulacion__isnull=True).exists()

def puede_cobrar(orden, codigo):
    return not vigencia(orden) and (codigo in ('reparado', 'no_aprobado') or
           codigo == 'entregado' and (not aprobada(orden) or (orden.costo_estimado or 0) > 0))

def avance_orden(d, u):
    orden = obtener(m.OrdenReparacion, d.get('orden_reparacion_id'))
    anterior = estado_actual(orden)
    codigo = d.get('codigo')
    cobrar = d.get('cobrar') is True
    exigir(codigo == anterior or codigo in SIGUIENTES.get(anterior, []), 'Cambio de estado no permitido.')
    # Una orden finalizada puede cobrarse, pero no editarse.
    if anterior not in SIGUIENTES:
        exigir(cobrar and codigo == anterior and puede_cobrar(orden, anterior), 'La orden ya está cerrada.')
    else:
        costo = d.get('costo_estimado')
        orden.costo_estimado = numero(costo, 'Costo') if costo is not None else None
        orden.diagnostico = texto(d.get('diagnostico'), 'Diagnóstico', limite=4000)
        if codigo == 'no_aprobado':
            orden.dias_garantia = 0
        orden.save()
        if codigo != anterior:
            registrar_estado(orden, codigo, u)
    resultado = {'numero': orden.numero}
    if cobrar:
        exigir(puede_cobrar(orden, codigo), 'La orden no se puede cobrar o ya tiene factura.')
        es_aprobada = aprobada(orden)
        exigir(not es_aprobada or (orden.costo_estimado or 0) > 0, 'Escribe un costo mayor a cero.')
        producto = m.Producto.objects.get(codigo='S0006' if es_aprobada else 'S0001', activo=True)
        resultado['elegido'] = {'producto_id': producto.pk, 'cantidad': 1,
                                 'precio': orden.costo_estimado if es_aprobada else None,
                                 'orden_reparacion_id': orden.pk}
    return resultado

def stock(producto):
    return sum(x.cantidad if x.tipo == 'entrada' else -x.cantidad
               for x in m.MovimientoInventario.objects.filter(producto=producto))

def linea_venta(producto, cantidad, cliente, precio_acordado=None):
    precio = m.PrecioProducto.objects.filter(producto=producto, tarifa=cliente.tarifa).first()
    if not precio:
        precio = m.PrecioProducto.objects.filter(producto=producto, tarifa__es_predeterminada=True).first()
    exigir(precio is not None, f'No hay precio configurado para {producto.nombre}.')
    if not producto.categoria_producto.es_servicio:
        exigir(stock(producto) >= cantidad, f'No hay stock suficiente de {producto.nombre}.')
    return dict(producto=producto, tarifa=precio.tarifa, descripcion=producto.nombre, cantidad=cantidad,
                precio_unitario=precio.precio if precio_acordado is None else precio_acordado,
                descuento=0, porcentaje_iva=producto.tipo_iva.porcentaje, costo_unitario=producto.precio_compra)

def inventario(factura, producto, tipo, motivo, cantidad, usuario):
    m.MovimientoInventario.objects.create(factura=factura, producto=producto, tipo=tipo, motivo=motivo,
                                          cantidad=cantidad, fecha_hora=timezone.now(), usuario=usuario)

def venta(d, u):
    caja = caja_abierta()
    cliente = obtener(m.Cliente, d.get('cliente_id'), activo=True)
    metodo = metodo_pago(d.get('metodo_pago_id'))
    elegidos = d.get('elegidos')
    exigir(isinstance(elegidos, list) and 0 < len(elegidos) <= 100, 'Agrega un producto.')
    orden = None
    if d.get('orden_reparacion_id') is not None:
        orden = obtener(m.OrdenReparacion, d['orden_reparacion_id'], cliente=cliente)
        exigir(puede_cobrar(orden, estado_actual(orden)), 'La orden no se puede cobrar.')
        es_aprobada = aprobada(orden)
        exigir(not es_aprobada or (orden.costo_estimado or 0) > 0, 'Falta definir el costo de la orden.')
        codigo = 'S0006' if es_aprobada else 'S0001'
    lineas, vistos, orden_incluida = [], set(), False
    for item in elegidos:
        exigir(isinstance(item, dict), 'Producto inválido.')
        producto = obtener(m.Producto, item.get('producto_id'), activo=True)
        exigir(producto.pk not in vistos, 'No se permiten productos duplicados.')
        vistos.add(producto.pk)
        cantidad = numero(item.get('cantidad'), 'Cantidad', 1, 10000)
        acordado = None
        if orden and producto.codigo == codigo:
            exigir(cantidad == 1, 'La orden solo puede cobrarse una vez.')
            orden_incluida = True
            acordado = orden.costo_estimado if es_aprobada else None
        lineas.append(linea_venta(producto, cantidad, cliente, acordado))
    exigir(not orden or orden_incluida, 'Falta el servicio asociado a la orden.')
    total = sum(l['cantidad'] * l['precio_unitario'] for l in lineas)
    # Mismo redondeo al centavo que el original (mitades hacia arriba).
    subtotal = sum((l['cantidad'] * l['precio_unitario'] * 200 + (100 + l['porcentaje_iva'])) //
                   (2 * (100 + l['porcentaje_iva'])) for l in lineas)
    exigir(d.get('pago') in ('completo', 'parcial'), 'Tipo de pago inválido.')
    pago = total if d.get('pago') == 'completo' else numero(d.get('monto'), 'Pago')
    exigir(0 <= pago <= total, 'El pago no puede superar el total.')
    exigir(cliente.tipo_identificacion.codigo != 'consumidor_final' or pago == total,
           'Consumidor final paga completo.')
    factura = m.Factura.objects.create(numero=f'FAC-{siguiente(m.Factura):06d}', cliente=cliente,
        cliente_identificacion=cliente.identificacion, cliente_razon_social=cliente.razon_social,
        cliente_direccion=cliente.direccion, orden_reparacion=orden, fecha_emision=timezone.now(),
        subtotal_sin_iva=subtotal, total_descuento=0, total_iva=total-subtotal, total=total, usuario=u)
    for linea in lineas:
        m.DetalleFactura.objects.create(factura=factura, **linea)
        producto = linea['producto']
        if not producto.categoria_producto.es_servicio:
            inventario(factura, producto, 'salida', 'venta', linea['cantidad'], u)
    if pago:
        movimiento(caja, 'ingreso', metodo, pago, f'Factura {factura.numero}', u, factura)
    return {'numero': factura.numero}

def neto(factura, metodo=None):
    qs = m.MovimientoCaja.objects.filter(factura=factura)
    if metodo:
        qs = qs.filter(metodo_pago=metodo)
    return sum(x.monto if x.tipo == 'ingreso' else -x.monto for x in qs)

def estado_ventas():
    tablas = [('categoriasproducto',m.CategoriaProducto), ('tiposiva',m.TipoIVA), ('productos',m.Producto),
              ('preciosproducto',m.PrecioProducto), ('facturas',m.Factura), ('detallefactura',m.DetalleFactura),
              ('movimientosinventario',m.MovimientoInventario)]
    return {nombre: [serializar(fila) for fila in modelo.objects.order_by(modelo._meta.pk.name).values()]
            for nombre, modelo in tablas}
