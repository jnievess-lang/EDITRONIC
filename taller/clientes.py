import re
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.utils import timezone
from . import models as m
from .caja import Regla, numero, serializar

def exigir(condicion, mensaje):
    if not condicion:
        raise Regla(mensaje)

def texto(valor, nombre, obligatorio=False, limite=255):
    if valor is None and not obligatorio:
        return None
    exigir(isinstance(valor, str), f'{nombre}: escribe un texto.')
    valor = valor.strip()
    exigir(len(valor) <= limite and (valor or not obligatorio), f'{nombre}: dato inválido.')
    return valor or None

def obtener(modelo, pk, **filtros):
    return modelo.objects.get(pk=numero(pk, 'Identificador', 1), **filtros)

def crear_cliente(d, u):
    tipo = obtener(m.TipoIdentificacion, d.get('tipo_identificacion_id'), activo=True)
    tarifa = obtener(m.Tarifa, d.get('tarifa_id'), activo=True)
    identificacion = texto(d.get('identificacion'), 'Identificación', True, 20).upper()
    patron = {'cedula': r'\d{10}', 'ruc': r'\d{13}'}.get(tipo.codigo, r'\S{3,20}')
    exigir(re.fullmatch(patron, identificacion), 'La identificación no tiene un formato válido.')
    nombre = texto(d.get('razon_social'), 'Nombre', True)
    telefono = texto(d.get('telefono'), 'Teléfono')
    if telefono:
        telefono = re.sub(r'[\s-]', '', telefono)
        exigir(re.fullmatch(r'\+?\d{7,15}', telefono), 'Teléfono inválido.')
    correo = texto(d.get('correo'), 'Correo')
    if correo:
        try:
            validate_email(correo)
        except ValidationError:
            raise Regla("Correo inválido.")
    valores = dict(tipo_identificacion=tipo, tarifa=tarifa, identificacion=identificacion,
                   razon_social=nombre, telefono=telefono, correo=correo,
                   direccion=texto(d.get('direccion'), 'Dirección', limite=2000))
    cliente_id = d.get('cliente_id')
    repetidos = m.Cliente.objects.filter(identificacion=identificacion)
    if cliente_id is not None:
        cliente = obtener(m.Cliente, cliente_id, activo=True)
        exigir(not repetidos.exclude(pk=cliente.pk).exists(), 'Identificación ya registrada.')
        for campo, valor in valores.items():
            setattr(cliente, campo, valor)
        cliente.save()
    else:
        exigir(not repetidos.exists(), 'Identificación ya registrada.')
        cliente = m.Cliente.objects.create(**valores, fecha_creacion=timezone.now())
    return {'uuid': str(cliente.uuid)}

def estado_clientes():
    return {nombre: [serializar(fila) for fila in modelo.objects.order_by(modelo._meta.pk.name).values()]
            for nombre, modelo in [('tarifas', m.Tarifa), ('tiposidentificacion', m.TipoIdentificacion), ('clientes', m.Cliente)]}
