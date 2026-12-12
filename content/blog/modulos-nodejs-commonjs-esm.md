---
title: 'require o import: CommonJS vs ES Modules en Node.js'
description: 'Node.js tiene dos sistemas de módulos y por eso a veces import falla y otras veces require. Qué es cada uno, cómo decide Node cuál usar ("type": "module", .mjs, .cjs), las diferencias reales y cómo resolver los errores más típicos.'
date: 2026-12-12
series: backend
tags: [Node.js, JavaScript, Módulos]
draft: false
---

Copias un ejemplo de internet en tu proyecto de Node y te salta:

```text
SyntaxError: Cannot use import statement outside a module
```

Cambias el `import` por `require` y ahora una librería dice:

```text
Error [ERR_REQUIRE_ESM]: require() of ES Module ... not supported
```

Bienvenido a uno de los dolores de cabeza clásicos de Node.js: **conviven dos sistemas de módulos**. Vamos a entenderlos para que dejen de sorprenderte.

> Si no sabes qué son `import` y `export`, lee antes **Módulos en JavaScript: import y export para ordenar tu código**.

## Un poco de historia

Cuando nació Node.js (2009), JavaScript **no tenía módulos**. Node adoptó un sistema llamado **CommonJS**, con `require` y `module.exports`. Años después, en 2015, JavaScript estandarizó sus propios módulos: los **ES Modules** (ESM), con `import` y `export`, que es lo que usan los navegadores.

Node soporta ESM desde hace años, pero por compatibilidad **mantiene CommonJS**. Por eso conviven los dos.

## CommonJS

```js
// precios.js
function formatearPrecio(monto) {
  return `S/ ${monto.toFixed(2)}`
}

module.exports = { formatearPrecio }
```

```js
// index.js
const { formatearPrecio } = require('./precios')
const fs = require('node:fs')

console.log(formatearPrecio(40))
```

## ES Modules

```js
// precios.js
export function formatearPrecio(monto) {
  return `S/ ${monto.toFixed(2)}`
}
```

```js
// index.js
import { formatearPrecio } from './precios.js'
import fs from 'node:fs'

console.log(formatearPrecio(40))
```

## Cómo decide Node cuál usar

Node mira **la extensión del archivo** y el **`package.json`** más cercano:

| Archivo | Se trata como |
| --- | --- |
| `.mjs` | Siempre ES Module |
| `.cjs` | Siempre CommonJS |
| `.js` con `"type": "module"` en `package.json` | ES Module |
| `.js` sin `"type"` (o con `"type": "commonjs"`) | CommonJS |

Así que, para usar `import` en tus archivos `.js`, añade a tu `package.json`:

```json
{
  "type": "module"
}
```

O desde la terminal:

```bash
npm pkg set type=module
```

> Las versiones recientes de Node pueden detectar la sintaxis de ESM en un `.js` aunque no pongas `"type"`, pero no te fíes de eso: **declara siempre el `type`** y el comportamiento será predecible.

## Las diferencias que de verdad importan

| | CommonJS | ES Modules |
| --- | --- | --- |
| Sintaxis | `require` / `module.exports` | `import` / `export` |
| Carga | Síncrona, cuando se ejecuta la línea | Se analiza antes de ejecutar; admite carga asíncrona |
| Extensión en imports relativos | Opcional (`./precios`) | **Obligatoria** (`./precios.js`) |
| `await` en el nivel superior | ❌ No | ✅ Sí |
| `__dirname` y `__filename` | ✅ Disponibles | ❌ Usa `import.meta.dirname` / `import.meta.filename` |
| Importar JSON | `require('./datos.json')` | `import datos from './datos.json' with { type: 'json' }` |
| Estándar del lenguaje | No (propio de Node) | Sí (igual que en el navegador) |

### La extensión obligatoria

Es el error más frecuente al pasarse a ESM:

```js
import { formatearPrecio } from './precios'    // ❌ ERR_MODULE_NOT_FOUND
import { formatearPrecio } from './precios.js' // ✅
```

(En proyectos con un bundler como Vite o Next.js no hace falta la extensión, porque el bundler resuelve las rutas. En Node "puro", sí).

### __dirname en ESM

```js
import path from 'node:path'

// En versiones de Node anteriores a 20.11 tendrías que calcularlo con fileURLToPath
const rutaDatos = path.join(import.meta.dirname, 'datos', 'productos.json')
```

### await en el nivel superior

```js
// Solo en ES Modules
const respuesta = await fetch('https://api.ejemplo.com/config')
const config = await respuesta.json()
```

## Mezclar los dos sistemas

- **Desde ESM puedes importar CommonJS**: `import express from 'express'` funciona aunque Express esté escrito en CommonJS.
- **Desde CommonJS, importar ESM** era imposible con `require` y había que usar `import()` dinámico (que devuelve una promesa). Las versiones modernas de Node ya permiten hacer `require()` de un módulo ESM sin `await` en el nivel superior, pero si mantienes un proyecto en una versión antigua, verás el error `ERR_REQUIRE_ESM`.

```js
// En CommonJS, la forma que funciona en cualquier versión
async function main() {
  const { default: chalk } = await import('chalk')
  console.log(chalk.green('¡Funciona!'))
}
main()
```

## ¿Cuál usar hoy?

**Para proyectos nuevos, ES Modules.** Es el estándar del lenguaje, es lo mismo que usas en el navegador y en React, permite `await` en el nivel superior y cada vez más librerías se publican solo en ESM.

CommonJS lo vas a encontrar en **proyectos existentes** y en muchos tutoriales antiguos. No hace falta migrar un proyecto que funciona solo por migrar, pero conviene saber leerlo.

## Errores comunes y cómo resolverlos

| Error | Causa | Solución |
| --- | --- | --- |
| `Cannot use import statement outside a module` | Usas `import` en un archivo que Node trata como CommonJS | Añade `"type": "module"` o usa `.mjs` |
| `require is not defined in ES module scope` | Usas `require` en un archivo ESM | Cambia a `import` (o renombra a `.cjs`) |
| `ERR_MODULE_NOT_FOUND` con una ruta relativa | Falta la extensión `.js` | Añádela al import |
| `__dirname is not defined` | Estás en ESM | Usa `import.meta.dirname` |
| `ERR_REQUIRE_ESM` | `require` de una librería que solo es ESM, en un Node antiguo | Pasa tu proyecto a ESM, usa `import()` o actualiza Node |

## Para profundizar

- En este blog: **Módulos en JavaScript: import y export**, **Node.js desde cero** y **npm y package.json explicados**.

En resumen: Node tiene dos sistemas de módulos: **CommonJS** (`require`, `module.exports`), el histórico, y **ES Modules** (`import`, `export`), el estándar. Node elige según la **extensión** (`.mjs`, `.cjs`) y el campo **`"type"`** del `package.json`. Para proyectos nuevos usa **ESM**, recuerda poner la **extensión `.js`** en los imports relativos y usa **`import.meta.dirname`** en lugar de `__dirname`.
