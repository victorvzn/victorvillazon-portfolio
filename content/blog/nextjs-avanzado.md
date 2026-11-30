---
title: 'Next.js avanzado: caché, streaming, Server Actions y rutas de API'
description: 'El siguiente paso tras lo básico de Next.js: el static shell, streaming con Suspense, use cache con cacheLife y cacheTag, generateStaticParams, formularios con Server Actions, Route Handlers, proxy.js y variables de entorno.'
date: 2026-11-30
series: frameworks
tags: [Next.js, React, Frameworks]
draft: false
---

En el post de **Next.js desde cero** creaste páginas con carpetas, usaste layouts, pediste datos en el servidor y publicaste en Vercel. Con eso ya tienes una web que funciona. Pero en cuanto el proyecto crece aparecen preguntas nuevas:

- ¿Hay que pedir los productos a la API **en cada visita**, o se pueden guardar?
- Si una parte de la página es lenta, ¿tiene que esperar **toda** la página?
- ¿Cómo envío un formulario **sin crear una API aparte**?
- ¿Cómo protejo una ruta o guardo una clave secreta?

Este post responde a todo eso con la tienda del post anterior. Está pensado para **Next.js 16**, que cambió bastante la forma de cachear datos. Si ves tutoriales con `getServerSideProps`, `export const revalidate` o `middleware.js`, son de versiones anteriores.

## La idea clave: el static shell

Next.js 16 intenta **preparar cada página por adelantado**, durante el `npm run build`, para servirla al instante (desde una **CDN**, una red de servidores repartidos por el mundo). Esa parte preparada se llama **static shell** ("cáscara estática").

Pero no todo se puede preparar por adelantado: el stock de un producto cambia cada minuto, y el nombre del usuario depende de quién visita. Así que cada trozo de la página cae en una de tres categorías:

| Tipo de contenido | Ejemplo | Qué haces tú |
| --- | --- | --- |
| **Estático** | El título, el menú, textos fijos | Nada: se prepara solo en el build |
| **Cacheado** | El catálogo de productos (cambia poco) | Marcarlo con `'use cache'` |
| **Dinámico** | El stock en tiempo real, las cookies del usuario | Envolverlo en `<Suspense>` |

Este modelo se llama **Cache Components**. Los proyectos nuevos creados con `create-next-app` lo traen activado. Compruébalo en tu `next.config` (`.js` o `.mjs`):

```js
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true
}

export default nextConfig
```

Lo bueno es que **Next.js te avisa**: si un componente pide datos sin `'use cache'` y sin `<Suspense>`, en `npm run dev` aparece un aviso que te dice qué componente es y cómo arreglarlo. No hace falta memorizar las reglas.

## Paso 1: streaming con Suspense

Imagina la página de un producto: los datos del producto cambian poco, pero el **stock** lo queremos siempre al día, y esa consulta tarda. Sin streaming, toda la página esperaría al stock.

**Streaming** significa que el servidor envía la página **por partes**: primero lo que ya está listo y después, en la misma respuesta, lo que tarda más. Se hace con **`<Suspense>`**, un componente de React que muestra un `fallback` (un "mientras tanto") hasta que lo de dentro termina:

```jsx
// app/productos/[id]/page.js
import { Suspense } from 'react'

async function Stock({ id }) {
  // Sin 'use cache': se pide en cada visita
  const respuesta = await fetch(`https://dummyjson.com/products/${id}?select=stock`)
  const { stock } = await respuesta.json()

  return <p>Quedan {stock} unidades</p>
}

export default async function DetalleProducto({ params }) {
  const { id } = await params

  return (
    <main>
      <h1>Producto {id}</h1>

      <Suspense fallback={<p>Consultando stock...</p>}>
        <Stock id={id} />
      </Suspense>
    </main>
  )
}
```

El usuario ve el título **al momento** y "Consultando stock..." en su lugar, que se sustituye por el número cuando llega. Si tienes **varias partes lentas**, envuelve cada una en su propio `<Suspense>`: se cargan en paralelo y cada una aparece cuando está lista.

¿Y el `loading.js` del post anterior? Es lo mismo: Next.js envuelve **toda la página** en un `<Suspense>` con ese archivo como `fallback`. Con `<Suspense>` a mano decides tú **qué trozo** espera, y el resto de la página no se bloquea.

## Paso 2: guardar datos con `use cache`

Pedir el catálogo a la API **en cada visita** es lento y gasta recursos, sobre todo si cambia una vez al día. La directiva **`'use cache'`** guarda el resultado de una función `async` y lo reutiliza.

Saca la lógica de datos a un archivo aparte, `lib/productos.js`:

```js
import { cacheLife, cacheTag } from 'next/cache'

export async function getProductos() {
  'use cache'
  cacheLife('hours')      // cuánto tiempo vale lo guardado
  cacheTag('productos')   // una etiqueta para borrarlo cuando queramos

  const respuesta = await fetch('https://dummyjson.com/products?limit=10')
  const { products } = await respuesta.json()
  return products
}

export async function getProducto(id) {
  'use cache'
  cacheLife('hours')
  cacheTag('productos', `producto-${id}`)

  const respuesta = await fetch(`https://dummyjson.com/products/${id}`)
  if (!respuesta.ok) return null
  return respuesta.json()
}
```

- **`'use cache'`** va en la **primera línea** del cuerpo de la función. Si lo pones arriba del archivo, se cachean todas sus funciones exportadas.
- **Los argumentos forman parte de la clave**: `getProducto(1)` y `getProducto(2)` se guardan por separado.
- **`cacheLife`** dice cuánto dura. Hay perfiles listos: `'seconds'`, `'minutes'`, `'hours'`, `'days'`, `'weeks'` y `'max'`. Con `'hours'`, como mucho una vez por hora Next.js vuelve a pedir los datos en segundo plano mientras sigue sirviendo lo guardado.
- **`cacheTag`** pone etiquetas al resultado. Las usaremos en el paso 5 para borrar la caché cuando algo cambie.

Ahora tu página queda más limpia:

```jsx
// app/productos/page.js
import Link from 'next/link'
import { getProductos } from '@/lib/productos'

export const metadata = { title: 'Productos | Mi Tienda' }

export default async function Productos() {
  const productos = await getProductos()

  return (
    <main>
      <h1>Productos</h1>
      <ul>
        {productos.map((producto) => (
          <li key={producto.id}>
            <Link href={`/productos/${producto.id}`}>{producto.title}</Link> · ${producto.price}
          </li>
        ))}
      </ul>
    </main>
  )
}
```

Como `getProductos` está cacheada, esta lista **entra en el static shell**: la página sale del build ya con los productos y no necesita `<Suspense>`.

El `@/` del `import` es un atajo que crea `create-next-app`: significa "la raíz del proyecto". Así no escribes `../../../lib/productos`.

### ¿Qué no se puede cachear?

Lo que depende **de quién visita**: `cookies()`, `headers()` o los parámetros de búsqueda de la URL (`?q=teclado`). Eso va dentro de un `<Suspense>`. Si necesitas un dato de ahí para una función cacheada, **léelo fuera y pásalo como argumento**: el argumento pasa a ser parte de la clave de la caché.

## Paso 3: preparar las páginas dinámicas en el build

`app/productos/[id]` sirve para cualquier id, pero Next.js no sabe **cuáles existen** hasta que alguien visita la página. Con **`generateStaticParams`** le das la lista para que las prepare en el build:

```jsx
// app/productos/[id]/page.js
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getProducto, getProductos } from '@/lib/productos'
import Stock from './Stock'

export async function generateStaticParams() {
  const productos = await getProductos()
  return productos.map((producto) => ({ id: String(producto.id) }))
}

export async function generateMetadata({ params }) {
  const { id } = await params
  const producto = await getProducto(id)
  if (!producto) return { title: 'Producto no encontrado' }

  return {
    title: `${producto.title} | Mi Tienda`,
    description: producto.description
  }
}

export default async function DetalleProducto({ params }) {
  const { id } = await params
  const producto = await getProducto(id)
  if (!producto) notFound()

  return (
    <main>
      <h1>{producto.title}</h1>
      <p>{producto.description}</p>
      <p>Precio: ${producto.price}</p>

      <Suspense fallback={<p>Consultando stock...</p>}>
        <Stock id={id} />
      </Suspense>
    </main>
  )
}
```

(El componente `Stock` del paso 1 ahora vive en su propio archivo, `app/productos/[id]/Stock.js`, con un `export default`).

- **`generateStaticParams`** devuelve un array de objetos con la forma `{ id: '1' }`. Los valores tienen que ser **texto**, por eso el `String(...)`. Con Cache Components debe devolver **al menos uno**.
- ¿Y un producto que no estaba en la lista? Next.js lo genera en la **primera visita** y lo guarda para los siguientes visitantes. Eso se llama **ISR** (*Incremental Static Regeneration*).
- **`generateMetadata`** es la versión dinámica del `metadata` del post anterior: cada producto tiene su propio `<title>`, lo que ayuda al SEO. Como usa `getProducto`, que está cacheada, la API solo se consulta una vez por producto aunque la llamen la metadata y la página.

## Paso 4: formularios con Server Actions

Queremos que los usuarios dejen **reseñas**. Con React solo, necesitarías una API, un `fetch` con `POST`, estados de carga... En Next.js existen las **Server Actions**: funciones que **se ejecutan en el servidor** pero que puedes pasar directamente al `action` de un `<form>`.

Primero, un sitio donde guardar las reseñas. Para practicar usamos un array en memoria, `lib/resenas.js`:

```js
import { cacheTag } from 'next/cache'

// Solo para practicar: se borra al reiniciar el servidor.
// En un proyecto real, aquí iría una base de datos.
const resenas = []

export async function getResenas(productoId) {
  'use cache'
  cacheTag(`resenas-${productoId}`)
  return resenas.filter((resena) => resena.productoId === productoId)
}

export async function guardarResena(resena) {
  resenas.push({ ...resena, id: crypto.randomUUID() })
}
```

Ahora la acción. La directiva **`'use server'`** arriba del archivo convierte todas sus funciones exportadas en Server Actions. `app/productos/[id]/acciones.js`:

```js
'use server'

import { updateTag } from 'next/cache'
import { guardarResena } from '@/lib/resenas'

export async function crearResena(estadoAnterior, formData) {
  const productoId = String(formData.get('productoId') ?? '')
  const autor = String(formData.get('autor') ?? '').trim()
  const texto = String(formData.get('texto') ?? '').trim()

  // Valida SIEMPRE en el servidor
  if (!autor || !texto) {
    return { error: 'Escribe tu nombre y tu reseña.' }
  }
  if (texto.length > 500) {
    return { error: 'La reseña no puede pasar de 500 caracteres.' }
  }

  await guardarResena({ productoId, autor, texto })

  updateTag(`resenas-${productoId}`) // borra la caché de las reseñas de este producto
  return { error: null, enviado: true }
}
```

- La función recibe un **`FormData`**, el objeto del navegador con los campos del formulario. `formData.get('autor')` lee el campo con `name="autor"`.
- El primer parámetro, **`estadoAnterior`**, lo pide `useActionState` (ahora lo vemos): es lo que devolvió la acción la vez anterior.
- **Devuelve un objeto** con el error o el éxito. Así el formulario puede mostrarlo.

Y el formulario, un componente de cliente porque muestra estados. `app/productos/[id]/FormResena.js`:

```jsx
'use client'

import { useActionState } from 'react'
import { crearResena } from './acciones'

const estadoInicial = { error: null, enviado: false }

export default function FormResena({ productoId }) {
  const [estado, accion, enviando] = useActionState(crearResena, estadoInicial)

  return (
    <form action={accion}>
      <input type="hidden" name="productoId" value={productoId} />

      <label>
        Tu nombre
        <input name="autor" required />
      </label>

      <label>
        Tu reseña
        <textarea name="texto" maxLength={500} required />
      </label>

      <button type="submit" disabled={enviando}>
        {enviando ? 'Enviando...' : 'Publicar reseña'}
      </button>

      {estado.error && <p role="alert">{estado.error}</p>}
      {estado.enviado && <p>¡Gracias por tu reseña!</p>}
    </form>
  )
}
```

**`useActionState`** es un hook de React que conecta el formulario con la acción y devuelve tres cosas:

1. **`estado`**: lo último que devolvió la acción (empieza siendo `estadoInicial`).
2. **`accion`**: la función que pones en `<form action={...}>`.
3. **`enviando`**: `true` mientras la acción se ejecuta. Perfecto para desactivar el botón y evitar envíos dobles.

Por último, muestra las reseñas y el formulario en la página del producto:

```jsx
// dentro de app/productos/[id]/page.js
import { getResenas } from '@/lib/resenas'
import FormResena from './FormResena'

async function Resenas({ productoId }) {
  const resenas = await getResenas(productoId)

  if (resenas.length === 0) return <p>Todavía no hay reseñas.</p>

  return (
    <ul>
      {resenas.map((resena) => (
        <li key={resena.id}>
          <strong>{resena.autor}:</strong> {resena.texto}
        </li>
      ))}
    </ul>
  )
}

// ...y en el JSX de DetalleProducto, debajo del stock:
<section>
  <h2>Reseñas</h2>
  <Resenas productoId={id} />
  <FormResena productoId={id} />
</section>
```

Al enviar el formulario: la acción guarda la reseña, **`updateTag`** borra la caché de las reseñas de ese producto y Next.js vuelve a pintar la página con la reseña nueva. Todo en **un solo viaje** al servidor, sin `fetch`, sin `useEffect` y sin crear una API.

### Seguridad: una Server Action es una puerta abierta

Aunque parezca una función normal, **cualquiera puede llamar a una Server Action** con una petición `POST`, sin pasar por tu formulario. Por eso:

- **Valida todo en el servidor**, como hicimos. El `required` y el `maxLength` del HTML ayudan al usuario, pero se saltan fácilmente.
- **No te fíes de los campos ocultos**: el `productoId` lo puede cambiar cualquiera. En un proyecto real, comprueba que el producto existe.
- Si la acción modifica algo privado (borrar, editar, pagar), **comprueba quién es el usuario** dentro de la propia acción.

### `updateTag`, `revalidateTag` y `revalidatePath`

| Función | Qué hace | Cuándo usarla |
| --- | --- | --- |
| **`updateTag('etiqueta')`** | Borra la caché **al momento** | En Server Actions, cuando el usuario debe ver su cambio enseguida |
| **`revalidateTag('etiqueta', 'max')`** | Marca la caché como vieja: se sigue sirviendo mientras se regenera en segundo plano | Cambios que pueden tardar unos segundos (un catálogo, un blog) |
| **`revalidatePath('/ruta')`** | Borra la caché de toda una ruta | Cuando no sabes qué etiquetas usa la página |

Prefiere las etiquetas: son más precisas que borrar rutas enteras.

## Paso 5: rutas de API con Route Handlers

A veces sí necesitas una URL de API: para que otro servicio te avise de un cambio (un **webhook**), para una app móvil o para devolver JSON. En Next.js se crean con un archivo **`route.js`**, que exporta una función por cada método HTTP (`GET`, `POST`...).

Ejemplo: el panel donde se editan los productos nos avisa cuando cambia algo, y nosotros borramos la caché. `app/api/revalidar/route.js`:

```js
import { revalidateTag } from 'next/cache'

export async function POST(request) {
  const secreto = request.headers.get('x-secreto')

  if (secreto !== process.env.REVALIDAR_SECRETO) {
    return Response.json({ error: 'No autorizado' }, { status: 401 })
  }

  revalidateTag('productos', 'max')
  return Response.json({ revalidado: true })
}
```

- La URL sale de las carpetas, como con las páginas: este archivo responde en **`/api/revalidar`**.
- **No puede haber un `route.js` y un `page.js` en la misma carpeta**: o es una página o es una API.
- Se usa **`Response.json()`**, la API estándar de la web, para devolver JSON con su código de estado.
- Aquí usamos `revalidateTag`, no `updateTag`: este último solo funciona dentro de Server Actions.

Pruébalo desde la terminal (con el servidor en marcha):

```bash
curl -X POST http://localhost:3000/api/revalidar -H "x-secreto: mi-clave-larga"
```

## Paso 6: variables de entorno y secretos

`process.env.REVALIDAR_SECRETO` sale de un archivo **`.env.local`** en la raíz del proyecto:

```bash
REVALIDAR_SECRETO=mi-clave-larga
NEXT_PUBLIC_NOMBRE_TIENDA=Mi Tienda
```

- Las variables **sin prefijo** solo existen **en el servidor**. Son las que usas para claves y contraseñas.
- Las que empiezan por **`NEXT_PUBLIC_`** se copian en el JavaScript del navegador, así que **cualquiera puede verlas**. Nunca pongas un secreto en una variable `NEXT_PUBLIC_`.
- **`.env.local` no se sube a Git** (`create-next-app` ya lo añade al `.gitignore`). En Vercel, las variables se configuran en **Settings → Environment Variables**.
- Después de cambiar el `.env.local`, **reinicia `npm run dev`**.

Para estar seguro de que un archivo con secretos **nunca** acaba en el navegador, instala el paquete `server-only` (`npm install server-only`) y añádelo arriba del archivo:

```js
// lib/pagos.js
import 'server-only'

export async function cobrar(importe) {
  // usa process.env.CLAVE_PASARELA_PAGO...
}
```

Si algún componente de cliente importa este archivo, el build falla con un error claro, en vez de filtrar el código sin avisar.

## Paso 7: proxy.js, código antes de cada petición

El archivo **`proxy.js`** en la raíz del proyecto (en versiones anteriores se llamaba `middleware.js`) se ejecuta **antes** de que Next.js responda. Sirve para redirigir, reescribir URLs o añadir cabeceras según la petición:

```js
// proxy.js
import { NextResponse } from 'next/server'

export function proxy(request) {
  const tieneSesion = request.cookies.has('sesion')

  if (!tieneSesion) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next() // deja pasar la petición
}

export const config = {
  matcher: '/admin/:path*' // solo para /admin y lo que cuelgue de ahí
}
```

- **`matcher`** limita en qué rutas se ejecuta. Sin él, se ejecuta en **todas**, incluidas imágenes y archivos.
- Úsalo para comprobaciones **rápidas**, como "¿tiene la cookie?". No es un buen sitio para consultas lentas a la base de datos.
- **No es tu única protección**: comprueba otra vez al usuario en la página y en las Server Actions. Que exista una cookie no significa que sea válida.
- Para redirecciones fijas (de `/tienda` a `/productos`), es más simple usar `redirects` en `next.config`.

## Paso 8: organizar rutas con grupos

Cuando la app crece, quizá la tienda y el panel de administración necesitan **layouts distintos**. Una carpeta con el nombre **entre paréntesis** es un **grupo de rutas**: organiza los archivos pero **no aparece en la URL**:

```bash
app/
├── (tienda)/
│   ├── layout.js          # cabecera con el carrito
│   ├── page.js            # /
│   └── productos/page.js  # /productos
├── (admin)/
│   ├── layout.js          # menú lateral del panel
│   └── admin/page.js      # /admin
└── layout.js              # el layout raíz, con <html> y <body>
```

Los layouts se **anidan**: `/productos` usa el layout raíz y, dentro, el de `(tienda)`. Al navegar entre páginas del mismo grupo, el layout **no se vuelve a pintar** y mantiene su estado (por ejemplo, el carrito de la cabecera).

## Tu turno

1. Mueve los `fetch` de tu tienda a `lib/productos.js` con `'use cache'`, `cacheLife('hours')` y `cacheTag('productos')`.
2. Añade `generateStaticParams` y `generateMetadata` a `app/productos/[id]/page.js`. Ejecuta `npm run build` y busca tus páginas de producto en la salida.
3. Crea el componente `Stock` dentro de un `<Suspense>`. Para ver el streaming, ralentízalo con `await new Promise((r) => setTimeout(r, 2000))` antes del `fetch`.
4. Añade el formulario de reseñas con una Server Action. Haz que también rechace los nombres de menos de 2 letras.
5. Crea `app/api/revalidar/route.js` con una clave en `.env.local` y pruébalo con `curl`, primero con la clave correcta y luego con una incorrecta.

## Errores comunes

- **Pedir datos sin `'use cache'` y sin `<Suspense>`.** Next.js te avisa en desarrollo: decide si ese dato se puede guardar (`'use cache'`) o tiene que ser fresco (`<Suspense>`).
- **Leer `cookies()` dentro de una función con `'use cache'`.** Lo que depende del usuario no se puede compartir entre usuarios: léelo fuera y pásalo como argumento.
- **Olvidar `'use server'`** en el archivo de las acciones. Sin la directiva, la función no se puede llamar desde el formulario.
- **Validar solo con HTML** (`required`, `maxLength`). Una Server Action se puede llamar sin tu formulario: valida en el servidor.
- **Usar `updateTag` en un Route Handler.** Solo funciona en Server Actions; en un `route.js` usa `revalidateTag`.
- **Poner un secreto en una variable `NEXT_PUBLIC_`.** Acaba en el navegador, visible para todos.
- **Confiar solo en `proxy.js` para la seguridad.** Vuelve a comprobar al usuario donde se leen o cambian los datos.
- **Seguir tutoriales antiguos**: `export const revalidate`, `fetch(..., { next: { revalidate } })` o `middleware.js` son del modelo anterior a Cache Components.

## Para profundizar

- [Caching en Next.js (en inglés)](https://nextjs.org/docs/app/getting-started/caching)
- [Mutating Data: Server Actions (en inglés)](https://nextjs.org/docs/app/getting-started/mutating-data)
- [Route Handlers (en inglés)](https://nextjs.org/docs/app/getting-started/route-handlers)
- [`useActionState` en la documentación de React (en inglés)](https://react.dev/reference/react/useActionState)

En resumen: Next.js 16 prepara cada página como un **static shell**. Lo que cambia poco lo guardas con **`'use cache'`**, con **`cacheLife`** para su duración y **`cacheTag`** para borrarlo cuando haga falta. Lo que tiene que ser fresco va en **`<Suspense>`** y llega por **streaming**. **`generateStaticParams`** prepara las rutas dinámicas en el build, las **Server Actions** procesan formularios en el servidor (validando siempre) y **`updateTag`** refresca la caché al momento. Para APIs tienes **`route.js`**, para los secretos **`.env.local`** sin `NEXT_PUBLIC_`, y para comprobaciones antes de cada petición, **`proxy.js`**.
