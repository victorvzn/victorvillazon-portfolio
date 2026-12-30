---
title: 'Caché e ISR en Next.js: revalidate, revalidatePath, revalidateTag y cómo cachea fetch'
description: 'El modelo de caché que usan casi todos los proyectos con App Router: páginas estáticas, dinámicas e ISR, qué hace que una ruta sea dinámica, cómo cachea fetch (force-cache, no-store, next.revalidate, next.tags), export const revalidate, y cuándo usar revalidatePath o revalidateTag.'
date: 2026-12-30
series: frameworks
tags: [Next.js, React, Frameworks, Caché]
draft: false
---

En el post de **Next.js avanzado** viste el modelo nuevo de Next.js 16: `'use cache'`, `cacheLife` y `cacheTag`. Pero si entras a trabajar en un proyecto que ya existe, lo más probable es que esté hecho con **Next.js 13, 14 o 15** y que su código se parezca más a esto:

```js
export const revalidate = 60

const respuesta = await fetch('https://dummyjson.com/products', {
  next: { revalidate: 3600, tags: ['productos'] }
})
```

Este es el **modelo clásico** de caché del App Router. Sigue funcionando en Next.js 16 si no activas `cacheComponents`, y es lo que te van a preguntar en una entrevista: qué es una página estática, una dinámica y una ISR, cómo cachea `fetch` y para qué sirven `revalidate`, `revalidatePath` y `revalidateTag`. Lo vemos con la misma tienda de los posts anteriores.

## Primero, ¿qué es "cachear"?

**Cachear** es guardar el resultado de algo costoso para reutilizarlo en vez de volver a hacerlo. Si 1.000 personas visitan tu catálogo en un minuto, no tiene sentido pedir los productos a la API 1.000 veces: los pides una vez, guardas la respuesta y se la das a todos.

El problema es el contrario: si guardas demasiado tiempo, el usuario ve **datos viejos** (un precio que ya cambió). Toda la caché de Next.js gira en torno a una pregunta: **¿cuándo vuelvo a pedir los datos?** A eso se le llama **revalidar**.

## Tres tipos de página: estática, dinámica e ISR

Next.js decide para cada ruta **cuándo se genera su HTML**:

| Tipo | Cuándo se genera el HTML | Ejemplo | Ventaja | Inconveniente |
| --- | --- | --- | --- | --- |
| **Estática** | Una vez, en el `npm run build` | "Sobre nosotros", un post del blog | Rapidísima, se sirve desde una CDN | Para cambiarla hay que volver a hacer build |
| **Dinámica** | En **cada visita**, en el servidor | El carrito, "Mi cuenta", resultados de búsqueda | Siempre al día y personalizada | Más lenta y gasta servidor en cada visita |
| **ISR** | En el build, y **se regenera** cada cierto tiempo o cuando tú lo pides | El catálogo, la ficha de un producto | Rápida como una estática y con datos bastante frescos | Puede mostrar datos viejos durante unos segundos |

**ISR** significa *Incremental Static Regeneration* ("regeneración estática incremental"): la página es estática, pero Next.js la **vuelve a generar** sin que tengas que hacer un build completo.

Una **CDN** (*Content Delivery Network*) es una red de servidores repartidos por el mundo que guardan copias de tus archivos y las sirven desde el más cercano al usuario.

### ¿Cómo sé de qué tipo es cada página?

Ejecuta `npm run build`. Al final aparece una tabla con todas tus rutas y un símbolo delante de cada una:

```bash
Route (app)
┌ ○ /
├ ○ /sobre-nosotros
├ ● /productos/[id]
│ ├ /productos/1
│ └ /productos/2
└ ƒ /carrito

○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand
```

- **○** estática.
- **●** estática generada a partir de una ruta con parámetros (`[id]`), gracias a `generateStaticParams`.
- **ƒ** dinámica: se genera en cada visita.

Si la ruta tiene revalidación por tiempo (ISR), la tabla también muestra cada cuánto se regenera. Acostúmbrate a mirar esta salida: es la forma más rápida de descubrir que una página que creías estática se ha vuelto dinámica sin querer.

## ¿Qué hace que una página sea dinámica?

Por defecto, Next.js intenta que **todas** las páginas sean estáticas. Una página pasa a ser dinámica en cuanto usa algo que **solo se conoce cuando llega la visita**:

- **`cookies()`** o **`headers()`** (de `next/headers`): dependen de quién visita.
- **`searchParams`** en una página: los parámetros de la URL (`/buscar?q=teclado`).
- Un **`fetch` con `cache: 'no-store'`** o con `next: { revalidate: 0 }`.
- Exportar **`dynamic = 'force-dynamic'`** o **`revalidate = 0`** en la página.

```jsx
// app/carrito/page.js
import { cookies } from 'next/headers'

export default async function Carrito() {
  const almacen = await cookies()
  const carritoId = almacen.get('carrito')?.value

  // ...pedir el carrito de ESTE usuario
  return <h1>Tu carrito</h1>
}
```

Esta página no se puede preparar en el build: el carrito es distinto para cada visitante. Next.js lo detecta solo y la marca como **ƒ**.

### Forzar el comportamiento: `dynamic`

Si quieres decidirlo tú, exporta `dynamic` desde la página o el layout:

```js
export const dynamic = 'force-dynamic' // siempre dinámica
// 'auto' (por defecto) | 'force-dynamic' | 'force-static' | 'error'
```

- **`'auto'`**: Next.js decide según lo que use la página. Es lo normal.
- **`'force-dynamic'`**: se genera en cada visita, aunque no use nada dinámico.
- **`'force-static'`**: se genera en el build; `cookies()` y `headers()` devuelven valores vacíos.
- **`'error'`**: debe ser estática; si algo la vuelve dinámica, el build falla. Útil para que nadie la estropee sin darse cuenta.

## Cómo cachea `fetch` en el App Router

En el App Router, Next.js **amplía el `fetch` del navegador** con opciones propias. Con ellas decides, petición por petición, si la respuesta se guarda y cuánto tiempo. Esa caché se llama **Data Cache** y vive en el servidor: se comparte entre todos los visitantes y sobrevive entre builds en Vercel.

### Las opciones

```js
// 1. Guardar la respuesta para siempre (hasta que la revalides)
fetch(url, { cache: 'force-cache' })

// 2. No guardar nada: se pide en cada visita (la página se vuelve dinámica)
fetch(url, { cache: 'no-store' })

// 3. Guardar, pero volver a pedir como mucho cada hora
fetch(url, { next: { revalidate: 3600 } })

// 4. Guardar con etiquetas, para borrarla cuando tú quieras
fetch(url, { next: { tags: ['productos'] } })
```

Se pueden combinar: `{ next: { revalidate: 3600, tags: ['productos'] } }` guarda una hora **y** se puede borrar antes con la etiqueta.

### Ojo: el comportamiento por defecto cambió

¿Qué pasa con un `fetch(url)` **sin opciones**? Depende de la versión, y es una de las preguntas trampa más típicas:

| Versión | `fetch(url)` sin opciones |
| --- | --- |
| **Next.js 13 y 14** | Se cachea (como `force-cache`) |
| **Next.js 15 y 16** | **No** se cachea por defecto |

En Next.js 15 y 16 hay un matiz: si la página no usa nada dinámico, se genera en el build, así que ese `fetch` se ejecuta **una vez, en el build**, y su resultado queda dentro del HTML. En la práctica parece cacheado, pero en cuanto la página use `cookies()` o algo dinámico, ese mismo `fetch` se repetirá en cada visita.

La lección: **no dependas del comportamiento por defecto**. Escribe siempre la opción que quieres (`force-cache`, `no-store` o `revalidate`) y así el código hace lo mismo en cualquier versión.

### Memoización: el mismo `fetch` dos veces no se pide dos veces

Mientras se genera **una** página, si varios componentes hacen el **mismo `fetch`** (misma URL y opciones), Next.js solo hace **una** petición y reparte el resultado. Esto se llama **memoización** (*request memoization*).

```jsx
// app/productos/[id]/page.js
async function getProducto(id) {
  const respuesta = await fetch(`https://dummyjson.com/products/${id}`, {
    next: { revalidate: 3600 }
  })
  return respuesta.json()
}

export async function generateMetadata({ params }) {
  const { id } = await params
  const producto = await getProducto(id) // 1ª llamada: hace la petición
  return { title: `${producto.title} | Mi Tienda` }
}

export default async function DetalleProducto({ params }) {
  const { id } = await params
  const producto = await getProducto(id) // 2ª llamada: reutiliza el resultado
  return <h1>{producto.title}</h1>
}
```

No es lo mismo que la Data Cache: la memoización **solo dura lo que tarda en generarse esa página**. Es lo que te permite pedir los datos donde los necesitas sin preocuparte por duplicar peticiones.

### ¿Y si no uso `fetch`?

Si lees de una base de datos con un ORM, no hay `fetch` al que ponerle opciones. Para eso existe **`unstable_cache`** de `next/cache`: envuelve tu función y acepta las mismas ideas (`revalidate` y `tags`):

```js
import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'

export const getProductos = unstable_cache(
  async () => db.producto.findMany(),
  ['productos'],                          // parte de la clave de la caché
  { revalidate: 3600, tags: ['productos'] }
)
```

El `unstable_` del nombre significa que la API podía cambiar. En Next.js 16 su sustituta es `'use cache'`, que viste en el post anterior.

## Revalidar por tiempo: `revalidate`

Hay dos formas de decir "vuelve a generar esto cada X segundos".

**En un `fetch`**, solo para esa petición:

```js
fetch('https://dummyjson.com/products', { next: { revalidate: 3600 } })
```

**En la página o el layout**, para toda la ruta:

```jsx
// app/productos/page.js
export const revalidate = 3600 // en segundos

export default async function Productos() {
  const respuesta = await fetch('https://dummyjson.com/products?limit=10')
  const { products } = await respuesta.json()
  // ...
}
```

- **`false`** (por defecto): se guarda indefinidamente.
- **`0`**: la página se genera en cada visita (dinámica).
- **Un número**: cada cuántos segundos, como mucho, se regenera.
- El valor tiene que ser un **número escrito tal cual**: `revalidate = 600` funciona, `revalidate = 60 * 10` no, porque Next.js lo lee durante el build sin ejecutar tu código.
- Si en una misma ruta hay varios valores (el layout dice 3600 y un `fetch` dice 60), **gana el más bajo**: toda la ruta se regenera cada 60 segundos.

### Cómo funciona por dentro (stale-while-revalidate)

Este es el punto que más se pregunta. Con `revalidate = 60`:

1. En el build se genera la página y se guarda.
2. Durante los siguientes 60 segundos, todos los visitantes reciben esa copia al instante.
3. Pasados los 60 segundos, el **siguiente visitante todavía recibe la copia vieja**. Pero su visita hace que Next.js empiece a regenerar la página **en segundo plano**.
4. Cuando termina, la página nueva sustituye a la vieja y la reciben los siguientes visitantes.
5. Si la regeneración falla (la API está caída), se sigue sirviendo la última versión buena.

A este patrón se le llama **stale-while-revalidate** ("sirve lo viejo mientras revalidas"). Dos consecuencias importantes:

- `revalidate = 60` **no** significa "se actualiza cada 60 segundos" sino "**como mucho** una vez cada 60 segundos, y solo si alguien visita". Si nadie entra en una hora, no se regenera en una hora.
- Siempre hay **un visitante** que ve la versión vieja: el que dispara la regeneración.

En `npm run dev` las páginas se generan **siempre en cada visita**, sin caché, para que veas tus cambios al momento. Para probar ISR de verdad usa `npm run build` y `npm run start`.

## ISR con rutas dinámicas: `generateStaticParams`

Junta `revalidate` con `generateStaticParams` (que viste en el post anterior) y tienes ISR en las fichas de producto:

```jsx
// app/productos/[id]/page.js
import { notFound } from 'next/navigation'

export const revalidate = 3600

export async function generateStaticParams() {
  const respuesta = await fetch('https://dummyjson.com/products?limit=10')
  const { products } = await respuesta.json()
  return products.map((producto) => ({ id: String(producto.id) }))
}

export default async function DetalleProducto({ params }) {
  const { id } = await params
  const respuesta = await fetch(`https://dummyjson.com/products/${id}`)
  if (!respuesta.ok) notFound()
  const producto = await respuesta.json()

  return (
    <main>
      <h1>{producto.title}</h1>
      <p>Precio: ${producto.price}</p>
    </main>
  )
}
```

- En el build se generan los 10 productos de la lista.
- Cada uno se regenera, como mucho, una vez por hora.
- ¿Y `/productos/25`, que no estaba en la lista? Se genera **en la primera visita** y se guarda para los siguientes. Esa es la parte "incremental" de ISR: no hace falta generar 10.000 productos en el build.

Si prefieres que los ids que no están en la lista den **404**, añade:

```js
export const dynamicParams = false
```

## Revalidar bajo demanda: `revalidatePath` y `revalidateTag`

Revalidar por tiempo tiene un problema: si cambias un precio, puede tardar hasta una hora en verse. Lo ideal es **avisar a Next.js en el momento** en que algo cambia. Para eso hay dos funciones de `next/cache`, que solo se pueden llamar en el **servidor**: dentro de una **Server Action** o de un **Route Handler** (`route.js`).

### `revalidatePath`: por ruta

Borra la caché de **una ruta**: la próxima visita la generará de nuevo.

```js
import { revalidatePath } from 'next/cache'

revalidatePath('/productos')                 // una ruta concreta
revalidatePath('/productos/3')               // un producto concreto
revalidatePath('/productos/[id]', 'page')    // TODOS los productos
revalidatePath('/', 'layout')                // todo el sitio
```

- Con una ruta con parámetros (`[id]`), el segundo argumento (`'page'` o `'layout'`) es obligatorio.
- `'layout'` incluye todas las páginas que cuelgan de ese layout.
- Usa la ruta **de tus carpetas**, no la que ve el usuario si hay `rewrites`.

### `revalidateTag`: por etiqueta

Borra todos los datos que tengan **una etiqueta**, estén en la página que estén. Primero etiquetas tus `fetch`:

```js
// lib/productos.js
export async function getProductos() {
  const respuesta = await fetch('https://dummyjson.com/products?limit=10', {
    next: { revalidate: 3600, tags: ['productos'] }
  })
  return (await respuesta.json()).products
}

export async function getProducto(id) {
  const respuesta = await fetch(`https://dummyjson.com/products/${id}`, {
    next: { revalidate: 3600, tags: ['productos', `producto-${id}`] }
  })
  return respuesta.json()
}
```

Y luego, cuando el panel de administración cambia un producto, nos avisa con un **webhook** (una petición que otro servicio hace a tu web cuando pasa algo):

```js
// app/api/revalidar/route.js
import { revalidateTag } from 'next/cache'

export async function POST(request) {
  if (request.headers.get('x-secreto') !== process.env.REVALIDAR_SECRETO) {
    return Response.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { productoId } = await request.json()

  if (productoId) {
    revalidateTag(`producto-${productoId}`) // solo ese producto
  } else {
    revalidateTag('productos')              // todo el catálogo
  }

  return Response.json({ revalidado: true })
}
```

La ventaja: el producto 3 puede aparecer en el catálogo, en su ficha, en la portada y en "productos relacionados". Con `revalidateTag('producto-3')` se actualiza **en todas partes** sin que tengas que acordarte de cada ruta.

> **Versiones:** en Next.js 14 y 15, `revalidateTag` recibe solo la etiqueta. En Next.js 16 se recomienda pasar también un perfil como segundo argumento, `revalidateTag('productos', 'max')`, y la versión de un solo argumento está marcada como obsoleta. Sigue la que use tu proyecto.

### ¿Cuál uso?

| | `revalidatePath` | `revalidateTag` |
| --- | --- | --- |
| **Qué borra** | Una ruta (o varias, con `'layout'`) | Todos los datos con esa etiqueta, en cualquier ruta |
| **Necesitas** | Saber qué rutas muestran el dato | Haber etiquetado los `fetch` |
| **Úsala cuando** | El cambio afecta a una página concreta (el perfil del usuario) | El mismo dato aparece en muchas páginas (un producto) |

Regla práctica: **prefiere las etiquetas**. Son más precisas y no se rompen si mañana el producto aparece en una página nueva. Usa `revalidatePath` para casos sencillos o cuando no controlas cómo se piden los datos.

### Desde un formulario (Server Action)

Después de guardar algo, revalida para que el usuario vea su cambio:

```js
// app/admin/productos/acciones.js
'use server'

import { revalidatePath, revalidateTag } from 'next/cache'

export async function cambiarPrecio(formData) {
  const id = String(formData.get('id'))
  const precio = Number(formData.get('precio'))

  // ...validar y guardar en la base de datos

  revalidateTag(`producto-${id}`)    // los datos del producto, en todas partes
  revalidatePath('/admin/productos') // y la tabla del panel
}
```

## Resumen de todo junto

| Quieres... | Usa |
| --- | --- |
| Una página que no cambia | Nada: es estática por defecto |
| Datos frescos en cada visita | `cache: 'no-store'` o `dynamic = 'force-dynamic'` |
| Guardar datos un tiempo | `next: { revalidate: N }` o `export const revalidate = N` |
| Preparar rutas `[id]` en el build | `generateStaticParams` |
| Actualizar en cuanto algo cambia | `next: { tags: [...] }` + `revalidateTag` |
| Actualizar una página concreta | `revalidatePath` |
| Cachear una consulta sin `fetch` | `unstable_cache` |

## ¿Y en Next.js 16 con Cache Components?

Si tu proyecto tiene `cacheComponents: true`, este modelo cambia por el del post anterior. La equivalencia es directa:

| Modelo clásico | Next.js 16 con Cache Components |
| --- | --- |
| `fetch(url, { cache: 'force-cache' })` | Una función con `'use cache'` |
| `next: { revalidate: 3600 }` / `export const revalidate` | `cacheLife('hours')` |
| `next: { tags: ['productos'] }` | `cacheTag('productos')` |
| `unstable_cache` | `'use cache'` |
| `dynamic = 'force-dynamic'` | Envolver la parte dinámica en `<Suspense>` |
| `revalidateTag` / `revalidatePath` | Las mismas, más `updateTag` en Server Actions |

Las ideas son las mismas (guardar, durante cuánto tiempo, con qué etiqueta y cómo borrarlo), solo cambia dónde se escriben. Si entiendes este post, el modelo nuevo te resultará natural.

## Tu turno

1. En tu tienda, añade `export const revalidate = 60` a `app/productos/page.js`. Ejecuta `npm run build` y busca la ruta en la tabla de la salida.
2. Crea `app/carrito/page.js` que lea una cookie con `cookies()`. Vuelve a hacer build y comprueba que aparece con **ƒ**.
3. Pon `export const dynamic = 'error'` en la página del carrito y mira qué pasa en el build. Luego quítalo.
4. Etiqueta los `fetch` de `lib/productos.js` con `tags` y crea `app/api/revalidar/route.js`. Con `npm run build && npm run start`, llama a la ruta con `curl` y comprueba que la página se regenera.
5. Añade `dynamicParams = false` a la ficha de producto y visita un id que no esté en `generateStaticParams`.

## Errores comunes

- **Probar la caché con `npm run dev`.** En desarrollo todo se genera en cada visita. Usa `npm run build` y `npm run start`.
- **Pensar que `revalidate = 60` actualiza la página cada minuto.** Se regenera como mucho una vez por minuto, y solo cuando alguien la visita; esa visita todavía recibe la versión vieja.
- **Fiarse del comportamiento por defecto de `fetch`.** Cambió entre Next.js 14 y 15. Escribe siempre `force-cache`, `no-store` o `revalidate`.
- **Volver dinámica una página sin querer** al leer `cookies()` o `searchParams` en un layout. Si el layout es dinámico, todas sus páginas también. Revisa los símbolos del build.
- **Escribir `revalidate = 60 * 10`.** Tiene que ser un número literal: `revalidate = 600`.
- **Llamar a `revalidatePath` o `revalidateTag` desde un componente de cliente.** Solo funcionan en Server Actions y Route Handlers.
- **Olvidar el segundo argumento** en `revalidatePath('/productos/[id]')`: con parámetros hay que indicar `'page'` o `'layout'`.
- **Dejar el webhook de revalidación sin clave.** Cualquiera podría vaciar tu caché una y otra vez. Comprueba un secreto de `.env.local`.

## Para profundizar

- [Caching and Revalidating, modelo anterior (en inglés)](https://nextjs.org/docs/app/guides/caching-without-cache-components)
- [Incremental Static Regeneration (en inglés)](https://nextjs.org/docs/app/guides/incremental-static-regeneration)
- [`fetch` en Next.js (en inglés)](https://nextjs.org/docs/app/api-reference/functions/fetch)
- [`revalidatePath` (en inglés)](https://nextjs.org/docs/app/api-reference/functions/revalidatePath)
- [`revalidateTag` (en inglés)](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)

En resumen: una página es **estática** (se genera en el build), **dinámica** (en cada visita, porque usa `cookies()`, `headers()`, `searchParams` o `no-store`) o **ISR** (estática que se regenera). `fetch` se configura petición por petición con **`cache`**, **`next.revalidate`** y **`next.tags`**, y desde Next.js 15 no cachea por defecto. **`revalidate`** regenera por tiempo con *stale-while-revalidate*, y **`revalidatePath`** y **`revalidateTag`** lo hacen bajo demanda: la primera por ruta y la segunda por etiqueta, que suele ser la mejor opción.
