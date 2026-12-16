---
title: 'Clean Architecture explicada con una API de Node.js'
description: 'Qué es Clean Architecture (y la arquitectura hexagonal), la regla de las dependencias, las capas de dominio, casos de uso y adaptadores, un ejemplo con Express y cuándo es demasiado para tu proyecto.'
date: 2026-12-16
series: ingenieria
tags: [Ingeniería de software, Arquitectura, Node.js]
draft: false
---

En un proyecto pequeño, poner toda la lógica dentro de las rutas de Express funciona. Pero cuando la aplicación crece, aparecen los problemas: la lógica de negocio está mezclada con SQL, con `req` y `res`, con llamadas a APIs externas... y cambiar cualquier cosa da miedo.

**Clean Architecture** (arquitectura limpia), propuesta por Robert C. Martin, es una forma de organizar el código para que **la lógica de negocio no dependa de los detalles técnicos**: ni del framework, ni de la base de datos, ni de la interfaz.

## La idea central: la regla de las dependencias

Imagina el código como **círculos concéntricos**:

```text
┌──────────────────────────────────────────────┐
│  Adaptadores: Express, base de datos, APIs   │
│   ┌──────────────────────────────────────┐   │
│   │  Casos de uso: lo que hace la app    │   │
│   │   ┌──────────────────────────────┐   │   │
│   │   │  Dominio: reglas de negocio  │   │   │
│   │   └──────────────────────────────┘   │   │
│   └──────────────────────────────────────┘   │
└──────────────────────────────────────────────┘
```

> **Regla de las dependencias**: el código solo puede depender de círculos **más internos**, nunca de los externos.

- El **dominio** no sabe que existe Express ni SQL.
- Los **casos de uso** usan el dominio, pero no saben qué base de datos hay.
- Los **adaptadores** (Express, SQL, el proveedor de correo) conocen a los de dentro y los conectan con el mundo.

¿El resultado? Puedes cambiar Express por otro framework, o SQLite por PostgreSQL, **sin tocar la lógica de negocio**.

## Las capas

### 1. Dominio (*entities*)

Las **reglas de negocio** más importantes, que existirían aunque no hubiera software. En una tienda: "un pedido no puede tener cantidad 0", "el envío es gratis desde 150 soles".

```js
// dominio/pedido.js
export const ENVIO_GRATIS_DESDE = 150

export function crearPedido({ clienteId, items }) {
  if (items.length === 0) throw new Error('El pedido necesita al menos un producto')
  if (items.some(item => item.cantidad <= 0)) throw new Error('Cantidad no válida')

  const subtotal = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  const envio = subtotal >= ENVIO_GRATIS_DESDE ? 0 : 10

  return { clienteId, items, subtotal, envio, total: subtotal + envio, estado: 'pendiente' }
}
```

Fíjate: **ni un import**. Es JavaScript puro, fácil de probar.

### 2. Casos de uso (*use cases*)

Lo que **hace** la aplicación: "realizar un pedido", "cancelar un pedido". Orquestan el dominio y usan **puertos**: interfaces de lo que necesitan del exterior (guardar, buscar precios, enviar correos), sin saber cómo se implementan.

```js
// casos-de-uso/realizar-pedido.js
import { crearPedido } from '../dominio/pedido.js'

export function crearRealizarPedido({ productos, pedidos, notificaciones }) {
  return async function realizarPedido({ clienteId, items }) {
    // Los precios salen del catálogo, nunca del cliente
    const itemsConPrecio = await Promise.all(items.map(async (item) => {
      const producto = await productos.buscarPorId(item.productoId)
      if (!producto) throw new Error(`Producto ${item.productoId} no existe`)
      return { ...item, precio: producto.precio }
    }))

    const pedido = crearPedido({ clienteId, items: itemsConPrecio })
    const guardado = await pedidos.guardar(pedido)
    await notificaciones.pedidoRealizado(guardado)
    return guardado
  }
}
```

`productos`, `pedidos` y `notificaciones` son dependencias **inyectadas** (lo vimos en **Inyección de dependencias**). El caso de uso solo sabe que tienen métodos como `buscarPorId` o `guardar`.

### 3. Adaptadores (*interface adapters* e infraestructura)

Todo lo que habla con el exterior:

- **Adaptadores de entrada**: reciben peticiones y llaman a los casos de uso (rutas de Express, comandos de la terminal, colas de mensajes).
- **Adaptadores de salida**: implementan los puertos (repositorio con SQL, cliente del proveedor de correo).

```js
// adaptadores/sql/repositorio-pedidos.js
export function crearRepositorioPedidosSQL(db) {
  return {
    async guardar(pedido) {
      const resultado = await db.execute({
        sql: 'INSERT INTO pedidos (cliente_id, total, estado) VALUES (?, ?, ?) RETURNING id',
        args: [pedido.clienteId, pedido.total, pedido.estado]
      })
      return { ...pedido, id: resultado.rows[0].id }
    }
  }
}
```

```js
// adaptadores/http/rutas-pedidos.js
import { Router } from 'express'

export function crearRutasPedidos({ realizarPedido }) {
  const router = Router()

  router.post('/pedidos', async (req, res) => {
    try {
      const pedido = await realizarPedido({ clienteId: req.usuario.id, items: req.body.items })
      res.status(201).json(pedido)
    } catch (error) {
      res.status(400).json({ error: error.message })
    }
  })

  return router
}
```

### 4. El punto de arranque: conectar todo

```js
// main.js
const productos = crearRepositorioProductosSQL(db)
const pedidos = crearRepositorioPedidosSQL(db)
const notificaciones = crearNotificacionesEmail({ apiKey: process.env.EMAIL_API_KEY })

const realizarPedido = crearRealizarPedido({ productos, pedidos, notificaciones })

app.use(crearRutasPedidos({ realizarPedido }))
```

## La estructura de carpetas

```text
src/
├── dominio/            ← reglas de negocio, JavaScript puro
│   └── pedido.js
├── casos-de-uso/       ← lo que hace la app
│   └── realizar-pedido.js
├── adaptadores/
│   ├── http/           ← Express (entrada)
│   ├── sql/            ← base de datos (salida)
│   └── email/          ← proveedor de correo (salida)
└── main.js             ← conecta las piezas
```

## Arquitectura hexagonal: la prima hermana

La **arquitectura hexagonal** (o *puertos y adaptadores*), de Alistair Cockburn, es una idea muy parecida: la aplicación en el centro, con **puertos** (lo que necesita o lo que ofrece) y **adaptadores** que los conectan con el mundo. Si en una entrevista te preguntan por una, la otra comparte el mismo principio: **la lógica de negocio no depende de los detalles técnicos**.

## Ventajas

- **Tests rápidos** del dominio y los casos de uso, sin base de datos ni servidor.
- **Cambiar la tecnología** (framework, base de datos, proveedor) toca solo los adaptadores.
- **La lógica de negocio se encuentra fácil**: está en un sitio, no repartida por las rutas.
- **Varias entradas** para la misma lógica: el mismo `realizarPedido` sirve para la API, un comando o un job programado.

## Cuándo es demasiado

Clean Architecture tiene un coste: **más archivos, más capas, más código de conexión**. No vale la pena para:

- Prototipos, MVPs y proyectos pequeños.
- Aplicaciones que son básicamente un CRUD (crear, leer, actualizar, borrar) sin lógica de negocio.
- Equipos que no la conocen y no tienen tiempo de aprenderla.

Un buen punto medio para empezar: **separar la lógica de negocio de las rutas** (en funciones o servicios) e **inyectar** la base de datos. Ya tienes el 80% de los beneficios con el 20% del esfuerzo. Si el proyecto crece, la separación completa llega sola.

## Errores comunes

- **Aplicarla a un CRUD sencillo** y triplicar el código sin beneficio.
- **Romper la regla de las dependencias**: que el dominio importe algo de Express o de la base de datos.
- **Pasar `req` y `res`** a los casos de uso.
- **Capas vacías** que solo pasan los datos de una a otra sin hacer nada.
- **Obsesionarse con las carpetas** y olvidar la idea: que la lógica no dependa de los detalles.

## Para profundizar

- En esta serie: **Inyección de dependencias**, **SOLID** y **Domain-Driven Design**.
- En este blog: **Express avanzado: middlewares, manejo de errores y validación**.

En resumen: **Clean Architecture** organiza el código en capas (**dominio, casos de uso y adaptadores**) con una regla: **las dependencias apuntan hacia dentro**. La lógica de negocio queda aislada de Express, la base de datos y las APIs, así que es **fácil de probar y de cambiar**. Es muy útil en aplicaciones con lógica compleja y demasiado para un CRUD: empieza separando la lógica de las rutas.
