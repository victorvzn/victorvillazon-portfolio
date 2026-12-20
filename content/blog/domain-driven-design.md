---
title: 'Domain-Driven Design (DDD) explicado para juniors'
description: 'DDD es diseñar el software alrededor del negocio, no de la base de datos. Lenguaje ubicuo, contextos delimitados, entidades, objetos de valor y agregados explicados con una tienda online, y cuándo vale la pena.'
date: 2026-12-20
series: ingenieria
tags: [Ingeniería de software, Arquitectura]
draft: false
---

En muchos proyectos, el diseño empieza por la base de datos: "tenemos una tabla `usuarios`, una tabla `pedidos`..." y el código se organiza alrededor de esas tablas. **Domain-Driven Design** (DDD, diseño guiado por el dominio) propone empezar por otro lado: **por entender el negocio**.

El término lo popularizó Eric Evans en su libro de 2003. Tiene fama de complicado, porque trae mucho vocabulario. Aquí vamos a ver las ideas principales con un ejemplo cotidiano: una tienda online.

## ¿Qué es el "dominio"?

El **dominio** es el área de conocimiento o de negocio para la que construyes software: comercio electrónico, reservas de hotel, seguros, logística, salud. Cada uno tiene sus reglas, su vocabulario y sus expertos.

La idea de DDD: **el software debe reflejar cómo funciona ese negocio**, y para eso hay que trabajar codo a codo con quienes lo conocen (los *expertos del dominio*).

DDD tiene dos partes:

- **Diseño estratégico**: cómo dividir un sistema grande y cómo hablar del negocio.
- **Diseño táctico**: cómo modelar el negocio en el código.

## Diseño estratégico

### Lenguaje ubicuo

El **lenguaje ubicuo** (*ubiquitous language*) es un vocabulario **común** entre developers y expertos del negocio, que se usa **igual** en las conversaciones, en los documentos y **en el código**.

Si el equipo de ventas dice "**reserva de stock**", en el código no debería llamarse `bloquearInventario` ni `holdItems`. Debería llamarse `reservarStock`.

```js
// ❌ El código habla otro idioma que el negocio
function procesarOrden(o) {
  if (o.st === 2) actualizarFlag(o.id, true)
}

// ✅ El código usa las palabras del negocio
function confirmarPedido(pedido) {
  if (pedido.estado === 'pagado') reservarStock(pedido)
}
```

Parece una tontería, pero elimina muchísimos malentendidos: cuando alguien de negocio dice "cuando el pedido se confirma...", sabes exactamente qué función buscar.

### Contextos delimitados

Una misma palabra puede significar cosas distintas en distintas partes del negocio. "**Producto**" no es lo mismo para cada equipo:

| Contexto | Qué es un "producto" para ellos |
| --- | --- |
| **Catálogo** | Nombre, descripción, fotos, categorías |
| **Inventario** | Unidades en cada almacén, stock reservado |
| **Ventas** | Precio, descuentos, impuestos |
| **Envíos** | Peso, tamaño, si es frágil |

Intentar un único modelo `Producto` con todo eso da un objeto gigante que nadie entiende. DDD propone separar el sistema en **contextos delimitados** (*bounded contexts*): partes del sistema con **su propio modelo y su propio lenguaje**. Cada contexto tiene su versión de "producto", con solo lo que necesita.

Estos contextos suelen corresponderse con **equipos** o con **módulos** del código (y, a veces, con microservicios distintos).

## Diseño táctico

### Entidades

Una **entidad** es algo con **identidad propia** que se mantiene aunque cambien sus datos. Un cliente sigue siendo el mismo cliente aunque cambie su dirección o su correo. Se identifican por un **id**.

```js
const cliente = { id: 'c-123', nombre: 'Ana', email: 'ana@ejemplo.com' }
```

### Objetos de valor

Un **objeto de valor** (*value object*) se define **solo por sus datos**, no tiene identidad. Dos montos de "50 soles" son intercambiables. Suelen ser **inmutables** y **validarse al crearse**.

```js playground=objeto-valor
function crearDinero(monto, moneda) {
  if (!Number.isFinite(monto) || monto < 0) throw new Error('Monto no válido')
  if (!['PEN', 'USD'].includes(moneda)) throw new Error('Moneda no soportada')
  return Object.freeze({ monto, moneda })
}

function sumar(a, b) {
  if (a.moneda !== b.moneda) throw new Error('No se pueden sumar monedas distintas')
  return crearDinero(a.monto + b.monto, a.moneda)
}

const precio = crearDinero(40, 'PEN')
const envio = crearDinero(10, 'PEN')
console.log(sumar(precio, envio)) // { monto: 50, moneda: 'PEN' }

try {
  sumar(precio, crearDinero(10, 'USD'))
} catch (error) {
  console.log(error.message)
}
```

En vez de pasar números sueltos por todo el código (¿soles o dólares?, ¿puede ser negativo?), el objeto de valor **garantiza las reglas** en un solo sitio.

### Agregados

Un **agregado** es un grupo de objetos que se tratan **como una unidad** para mantener las reglas del negocio. Tiene una **raíz** (la entidad principal) y todo cambio pasa por ella.

Ejemplo: un `Pedido` con sus líneas. Regla: "un pedido confirmado no se puede modificar". Si cualquiera pudiera añadir líneas directamente, la regla se rompería. Así que **todo pasa por el pedido**:

```js
function agregarLinea(pedido, linea) {
  if (pedido.estado !== 'borrador') throw new Error('Solo se pueden modificar pedidos en borrador')
  return { ...pedido, lineas: [...pedido.lineas, linea] }
}
```

### Eventos de dominio

Un **evento de dominio** es algo importante que **ya pasó** en el negocio, nombrado en pasado: `PedidoConfirmado`, `PagoRechazado`, `StockAgotado`. Otras partes del sistema reaccionan a ellos (enviar un correo, actualizar el inventario). Lo vemos en **Arquitectura basada en eventos**.

### Repositorios

Un **repositorio** es la pieza que guarda y recupera agregados, escondiendo la base de datos: `pedidos.guardar(pedido)`, `pedidos.buscarPorId(id)`. Es el mismo concepto que vimos en **Clean Architecture**.

## Cuándo vale la pena DDD

| ✅ Vale la pena | ❌ Probablemente no |
| --- | --- |
| Negocio con muchas reglas complejas (seguros, banca, logística) | Un CRUD sin lógica de negocio |
| Varios equipos trabajando en un sistema grande | Un proyecto pequeño o un prototipo |
| Acceso a expertos del negocio | Nadie del negocio disponible para hablar |
| Un sistema que va a vivir muchos años | Algo temporal |

Aunque no apliques DDD completo, **dos ideas valen para cualquier proyecto**: usar en el código **las palabras del negocio** (lenguaje ubicuo) y **validar las reglas en un solo sitio** (objetos de valor).

## Errores comunes

- **Empezar por el vocabulario táctico** (agregados, repositorios) sin entender el negocio.
- **Inventarse los nombres** en vez de usar los del negocio.
- **Un modelo gigante** para todo el sistema en lugar de contextos delimitados.
- **Aplicar DDD a un CRUD** y llenarlo de capas.
- **Hacer DDD sin hablar con expertos del negocio**: es la parte más importante.

## Para profundizar

- En esta serie: **Clean Architecture** y **Arquitectura basada en eventos**.
- En este blog: **Código limpio para juniors** (nombres que explican el código).

En resumen: **DDD** es diseñar el software alrededor del **negocio**. Usa el **lenguaje ubicuo** (las mismas palabras en conversaciones y código), divide los sistemas grandes en **contextos delimitados** y modela con **entidades, objetos de valor, agregados y eventos**. Es muy valioso en dominios complejos y excesivo para un CRUD, pero sus ideas básicas mejoran cualquier proyecto.
