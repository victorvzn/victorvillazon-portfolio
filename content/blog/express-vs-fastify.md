---
title: 'Express vs Fastify: diferencias, rendimiento y cuál elegir'
description: 'Express es el framework de Node.js más conocido; Fastify, la alternativa moderna centrada en el rendimiento y la validación con JSON Schema. La misma API escrita con los dos, comparación honesta y cuándo elegir cada uno.'
date: 2026-12-12
series: backend
tags: [Node.js, Express, Fastify, Backend]
draft: false
---

Si aprendes backend con Node.js, empiezas casi seguro con **Express**: es el framework más usado, el que aparece en todos los tutoriales y en la mayoría de ofertas. Pero tarde o temprano alguien te dirá: "¿Y por qué no usas **Fastify**? Es más rápido".

Vamos a ver la misma API escrita con los dos y en qué se diferencian de verdad.

> Este post asume que ya conoces Express. Si no, empieza por **Express desde cero: tu primer servidor sin sufrir**.

## La misma API con los dos

Una ruta para listar productos y otra para crear uno, con validación.

### Express

```js
import express from 'express'
import { z } from 'zod'

const app = express()
app.use(express.json())

const productos = []

const ProductoSchema = z.object({
  nombre: z.string().min(1),
  precio: z.number().positive()
})

app.get('/productos', (req, res) => {
  res.json(productos)
})

app.post('/productos', (req, res) => {
  const resultado = ProductoSchema.safeParse(req.body)
  if (!resultado.success) {
    return res.status(400).json({ error: resultado.error.issues })
  }
  const producto = { id: productos.length + 1, ...resultado.data }
  productos.push(producto)
  res.status(201).json(producto)
})

app.listen(3000, () => console.log('Express en http://localhost:3000'))
```

### Fastify

```js
import Fastify from 'fastify'

const app = Fastify({ logger: true })

const productos = []

app.get('/productos', async () => productos)

app.post('/productos', {
  schema: {
    body: {
      type: 'object',
      required: ['nombre', 'precio'],
      properties: {
        nombre: { type: 'string', minLength: 1 },
        precio: { type: 'number', exclusiveMinimum: 0 }
      },
      additionalProperties: false
    }
  }
}, async (request, reply) => {
  const producto = { id: productos.length + 1, ...request.body }
  productos.push(producto)
  return reply.code(201).send(producto)
})

await app.listen({ port: 3000 })
```

Se parecen mucho, pero fíjate en algunas diferencias:

- En Fastify, **devuelves** el resultado (`return productos`) en vez de llamar a `res.json`.
- **El JSON del body ya viene parseado**, sin `app.use(express.json())`.
- **La validación es parte de la ruta** (`schema`), con **JSON Schema**. Si el body no cumple, Fastify responde un `400` automáticamente, sin que escribas el `if`.
- **Los logs vienen incluidos** (`logger: true`, usa pino por debajo).
- **`async/await` es lo natural**: si una función `async` lanza un error, Fastify lo captura y responde con un `500`.

## Las diferencias de fondo

| | Express | Fastify |
| --- | --- | --- |
| **Popularidad** | Enorme: el estándar de facto, más tutoriales y respuestas | Muy usado y creciendo, comunidad más pequeña |
| **Rendimiento** | Suficiente para la mayoría de aplicaciones | Bastante más rápido en benchmarks (más peticiones por segundo) |
| **Validación** | No incluida: usas Zod, Joi, express-validator... | Integrada con JSON Schema (y se puede usar Zod o TypeBox con plugins) |
| **Serialización** | `JSON.stringify` normal | Puede usar el schema de respuesta para serializar más rápido y **no enviar campos que no declaraste** |
| **Logs** | No incluidos (añades pino, morgan...) | Incluidos (pino) |
| **Async/await** | Express 5 ya captura los errores de funciones async; en Express 4 había que hacerlo a mano | Soportado desde el diseño |
| **Extensiones** | Middlewares: `app.use(...)` | Plugins con encapsulación, *hooks* y *decorators* |
| **TypeScript** | Tipos de la comunidad (`@types/express`) | Tipos incluidos |

### Sobre el rendimiento

Fastify suele aparecer **bastante por delante** en los benchmarks. Pero ojo: esos benchmarks miden rutas que casi no hacen nada. En una aplicación real, lo que más tarda suele ser **la base de datos o las llamadas a otros servicios**, no el framework. Si tu endpoint pasa 80 ms esperando a la base de datos, ahorrar un milisegundo en el framework no se nota.

El rendimiento importa de verdad cuando tienes **mucho tráfico** y endpoints rápidos (APIs muy concurridas, *gateways*, microservicios).

### La serialización con schema de respuesta

Una ventaja menos conocida, y muy útil para la seguridad:

```js
app.get('/usuarios/:id', {
  schema: {
    response: {
      200: {
        type: 'object',
        properties: { id: { type: 'number' }, nombre: { type: 'string' } }
      }
    }
  }
}, async (request) => {
  return db.usuarios.buscar(request.params.id) // aunque traiga "passwordHash"...
})
// ...la respuesta solo incluye id y nombre
```

Si por error devuelves el objeto completo del usuario, **los campos no declarados no se envían**. Es una red de seguridad contra fugas de datos.

## ¿Cuál elegir?

**Express** si:

- Estás **aprendiendo** backend: hay muchísimo más material.
- El proyecto ya usa Express o el equipo lo conoce.
- Necesitas un middleware concreto que solo existe para Express.
- El rendimiento del framework no es un cuello de botella (casi siempre).

**Fastify** si:

- Empiezas un proyecto nuevo y quieres **validación, logs y async** bien integrados desde el principio.
- Tienes **mucho tráfico** y el rendimiento del framework sí importa.
- Te gusta definir la **forma de la entrada y la salida** de cada ruta con schemas.

Y lo importante: **lo que aprendes en uno sirve para el otro**. Rutas, parámetros, códigos de estado, middlewares o hooks, validación, manejo de errores... son los mismos conceptos. Cambiar de uno a otro lleva días, no meses.

## Otras opciones que verás

- **NestJS**: un framework más estructurado (inspirado en Angular), con módulos, inyección de dependencias y decoradores. Usa Express o Fastify por debajo. Popular en empresas.
- **Hono**: ligero y rápido, funciona en Node, Bun, Deno y plataformas *edge* (como Cloudflare Workers).
- **Koa**: del mismo equipo original de Express, más minimalista.

## Errores comunes

- **Elegir framework solo por benchmarks** sin medir dónde se va el tiempo en tu aplicación.
- **Usar middlewares de Express en Fastify** sin el plugin de compatibilidad (`@fastify/express`), o esperar que funcionen igual.
- **En Fastify, devolver un valor y llamar a `reply.send` a la vez** en la misma ruta.
- **Saltarse la validación** en cualquiera de los dos.

## Para profundizar

- En esta serie: **Express desde cero**, **Express avanzado: middlewares, manejo de errores y validación con Zod** y **FastAPI vs Express**.
- [Documentación de Fastify](https://fastify.dev/docs/latest/)

En resumen: **Express** es el framework más popular y con más recursos; **Fastify** es más moderno, **más rápido** y trae **validación con JSON Schema, logs y async** integrados. Para aprender o en proyectos existentes, Express está perfecto; para proyectos nuevos con mucho tráfico o si valoras los schemas, Fastify es una gran opción. Los conceptos son los mismos: aprende uno bien y el otro te costará poco.
