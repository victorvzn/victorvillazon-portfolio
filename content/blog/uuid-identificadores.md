---
title: 'UUID vs ID autoincremental: cómo identificar registros en tu base de datos'
description: '¿id 1, 2, 3 o un UUID como 3f2c...? Ventajas y problemas de cada uno, por qué los ids consecutivos pueden ser un riesgo de seguridad, qué es UUID v4 y v7, cómo generarlos en JavaScript y alternativas como nanoid.'
date: 2026-12-16
series: backend
tags: [Backend, Bases de datos, Node.js]
draft: false
---

Cada registro de tu base de datos necesita un **identificador único**: el usuario `45`, el pedido `1032`. La forma más habitual al empezar es un **número autoincremental**: la base de datos asigna 1, 2, 3... automáticamente.

Pero en muchas APIs verás ids como `3f2c8a1e-9b4d-4c6e-a8f1-2d7e5b0c9a34`. Eso es un **UUID**. ¿Por qué complicarse?

## ID autoincremental

```sql
CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  total REAL NOT NULL
);
```

**Ventajas:**

- **Simple**: la base de datos se encarga.
- **Pequeño**: ocupa poco y los índices son rápidos.
- **Legible**: "el pedido 1032" se dicta fácil por teléfono.
- **Ordenado**: sabes que el 1033 se creó después del 1032.

**Problemas:**

- **Revela información**: si tu pedido es el `1032` y una semana después haces otro y es el `1532`, sabes que la tienda tiene unos 500 pedidos por semana. Tu competencia también puede saberlo.
- **Se puede adivinar**: si la URL es `/pedidos/1032`, alguien probará `/pedidos/1031`. Si tu API no comprueba bien los permisos, **verá el pedido de otra persona**. (Este fallo es tan común que tiene nombre: **IDOR**, *Insecure Direct Object Reference*).
- **Solo la base de datos lo sabe**: no conoces el id hasta que insertas el registro.
- **Difícil de combinar**: si juntas datos de dos bases de datos, los dos tendrán un pedido `1`.

> Importante: la solución al IDOR es **comprobar siempre los permisos** en el servidor ("¿este pedido pertenece al usuario que lo pide?"). Usar ids difíciles de adivinar es una capa extra, **no un sustituto**.

## UUID

Un **UUID** (*Universally Unique Identifier*) es un identificador de 128 bits, escrito como 36 caracteres:

```text
3f2c8a1e-9b4d-4c6e-a8f1-2d7e5b0c9a34
```

Se puede generar **en cualquier sitio** (el servidor, el navegador, un móvil sin conexión) sin preguntar a nadie, y la probabilidad de que dos coincidan es tan absurdamente baja que, en la práctica, se considera cero.

**Ventajas:**

- **No revela nada** ni se puede adivinar.
- **Se genera antes de guardar**: puedes crear el id en el cliente o en el servidor antes de insertar.
- **Único globalmente**: puedes juntar datos de varias bases de datos o servicios sin conflictos.

**Problemas:**

- **Más grande**: 16 bytes (o 36 caracteres si se guarda como texto) frente a 4 u 8 de un número.
- **Ilegible**: nadie dicta un UUID por teléfono.
- **Los UUID v4 son aleatorios**, y eso puede empeorar el rendimiento de los índices en tablas muy grandes, porque cada registro nuevo se inserta en un lugar aleatorio del índice en vez de al final.

## Las versiones que importan: v4 y v7

| Versión | Cómo se genera | Cuándo |
| --- | --- | --- |
| **v4** | Totalmente aleatorio | La opción por defecto durante años; sirve para casi todo |
| **v7** | Empieza con la **fecha y hora** y el resto es aleatorio | Ideal para claves primarias: **se ordenan por fecha de creación** y son amables con los índices |

Un UUID v7 tiene lo mejor de los dos mundos: es único y difícil de adivinar, pero **ordenado** como un autoincremental. Si vas a usar UUID como clave primaria en una tabla nueva, **v7 es la mejor opción hoy**.

> Un UUID v7 revela **cuándo** se creó el registro (con precisión de milisegundos). Casi nunca es un problema, pero tenlo en cuenta.

## Generarlos en JavaScript

Los navegadores modernos y Node.js traen **`crypto.randomUUID()`**, que genera un UUID v4 seguro, sin instalar nada:

```js playground=uuid
const id = crypto.randomUUID()
console.log(id)
console.log(id.length) // 36

// Comprobar que tiene el formato de un UUID
const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
console.log(esUuid.test(id))
```

> No uses `Math.random()` para generar identificadores: no es seguro ni garantiza unicidad.

Para **UUID v7**, puedes usar el paquete `uuid`:

```bash
npm install uuid
```

```js
import { v7 as uuidv7 } from 'uuid'

console.log(uuidv7()) // por ejemplo: 0193b1e4-6f2a-7c3d-9e8f-4a1b2c3d4e5f
```

Algunas bases de datos también los generan ellas mismas (PostgreSQL, por ejemplo, tiene `gen_random_uuid()` para v4 y, en versiones recientes, `uuidv7()`).

## Ids cortos para URLs: nanoid

Si quieres algo único pero **corto**, para URLs o enlaces para compartir, **nanoid** genera ids como `V1StGXR8_Z5jdHi6B-myT`:

```js
import { nanoid } from 'nanoid'

const slug = nanoid(10) // "IRFa-VaY2b"
```

Útil para enlaces de invitación, links cortos o códigos públicos.

## La estrategia mixta

Muchos sistemas combinan los dos:

- **Id interno autoincremental** (o UUID v7) como clave primaria, que **nunca sale de la base de datos**.
- **Id público** (UUID o nanoid) que es el que aparece en las URLs y en la API.
- **Código legible** para las personas cuando hace falta: `PED-2026-001032` para atención al cliente.

## ¿Qué uso?

| Situación | Recomendación |
| --- | --- |
| Proyecto de aprendizaje o herramienta interna | Autoincremental, sin problema |
| API pública con ids en las URLs | UUID (v7 si es clave primaria) o id público aparte |
| Ids generados en el cliente o sin conexión | UUID |
| Datos de varios servicios o bases de datos | UUID |
| Enlaces cortos para compartir | nanoid |
| Números que leen las personas (facturas, pedidos) | Un código legible aparte, además del id |

## Errores comunes

- **Creer que un UUID sustituye la comprobación de permisos.** No lo hace.
- **Generar ids con `Math.random()`** o con la fecha (`Date.now()`): no son únicos con muchas peticiones a la vez.
- **Guardar UUID como texto** cuando la base de datos tiene un tipo `uuid` nativo, más compacto.
- **Usar UUID v4 como clave primaria** en tablas enormes sin conocer el impacto en los índices (usa v7).
- **Exponer ids autoincrementales** en APIs públicas sin pensar en lo que revelan.

## Para profundizar

- En esta serie: **Express: crea una API REST completa (CRUD)** y **SQL desde cero**.
- En este blog: **Seguridad en el frontend: XSS, CSRF, tokens y buenas prácticas**.

En resumen: el **id autoincremental** es simple, pequeño y legible, pero **revela información** y **se puede adivinar**. El **UUID** es único en cualquier sitio y no revela nada, a cambio de ser más grande. Para claves primarias nuevas, **UUID v7** combina unicidad y orden. Genera UUID con **`crypto.randomUUID()`** y recuerda que **ningún id sustituye la comprobación de permisos**.
