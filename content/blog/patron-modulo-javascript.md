---
title: 'El patrón módulo en JavaScript: de la IIFE a import y export'
description: 'Qué problema resolvía el patrón módulo (variables globales que chocan), qué es una IIFE, cómo crear un módulo con datos privados, el patrón módulo revelador, en qué se diferencia de una fábrica y por qué hoy los módulos ES hacen lo mismo con import y export.'
date: 2026-12-26
series: javascript
tags: [JavaScript, Patrones, Closures, Módulos, Intermedio]
draft: false
---

Abre el código de una web con unos años encima o el de un plugin de jQuery, y tarde o temprano verás algo así:

```js
;(function () {
  // ...cientos de líneas
})()
```

Paréntesis por todas partes, una función sin nombre que se ejecuta sola... Parece magia negra, pero es uno de los patrones más famosos de JavaScript: el **patrón módulo**. Entenderlo te sirve para tres cosas: leer código antiguo sin miedo, entender **por qué** existen `import` y `export`, y responder una pregunta típica de entrevista.

> Este post se apoya en los closures (el de la mochila) y en el scope. Si no los tienes frescos, échales un vistazo antes.

## El problema: todo era global

Antes de que existieran los módulos de JavaScript (llegaron en 2015 y los navegadores tardaron unos años en soportarlos), una web cargaba sus archivos así:

```html
<script src="carrito.js"></script>
<script src="usuario.js"></script>
<script src="app.js"></script>
```

Todos esos archivos compartían **el mismo ámbito global**. Una variable declarada en el nivel superior de `carrito.js` era visible (y modificable) desde `usuario.js` y `app.js`. Mira lo que pasa si dos archivos usan el mismo nombre:

```js playground=choque
// carrito.js
var total = 0
function agregar(precio) {
  total = total + precio
}

// usuario.js (otro archivo, otra persona del equipo)
var total = 'Ana García' // "total" de puntos... o eso creía

// app.js
agregar(20)
console.log(total) // "Ana García20" 😱
```

Nadie hizo nada "mal" en su archivo, pero juntos se rompen. Además, cualquiera podía hacer `total = -500` desde la consola o desde otro script. Con apps de miles de líneas y varios developers, era un caos.

## La solución: meter todo dentro de una función

Ya sabes que las variables declaradas **dentro de una función** solo existen ahí dentro. Así que la idea fue: **envolver cada archivo en una función** y ejecutarla en el momento.

### Qué es una IIFE

Una **IIFE** (*Immediately Invoked Function Expression*, expresión de función invocada inmediatamente; se pronuncia "ifi") es una función que **se define y se ejecuta a la vez**:

```js playground=iife
;(function () {
  const mensaje = 'Hola desde dentro'
  console.log(mensaje)
})()

console.log(typeof mensaje) // "undefined": no existe fuera
```

Despiézala:

1. `function () { ... }` es una función sin nombre.
2. Los **paréntesis de alrededor** `( ... )` convierten la declaración en una **expresión**. Sin ellos, JavaScript leería `function () {}` como una declaración de función sin nombre y daría un error de sintaxis.
3. Los **paréntesis del final** `()` la **ejecutan**, igual que cuando escribes `saludar()`.
4. El **punto y coma del principio** es un seguro (lo explico en los errores comunes).

También se puede escribir con una función flecha:

```js
;(() => {
  console.log('Yo también soy una IIFE')
})()
```

Todo lo que declares dentro queda **encerrado**: no ensucia el ámbito global ni choca con nadie.

## El patrón módulo: una IIFE que devuelve algo

Una IIFE que no devuelve nada aísla el código, pero desde fuera no se puede usar. El **patrón módulo** da el siguiente paso: la IIFE **devuelve un objeto** con lo que quieres que sea **público**, y el resto queda **privado**.

```js playground=modulo
const carrito = (function () {
  // Privado: nadie de fuera puede tocarlo
  const productos = []
  const IVA = 0.18

  function calcularSubtotal() {
    return productos.reduce((suma, p) => suma + p.precio, 0)
  }

  // Público: lo que devolvemos
  return {
    agregar(nombre, precio) {
      productos.push({ nombre, precio })
    },
    total() {
      return calcularSubtotal() * (1 + IVA)
    },
    cantidad() {
      return productos.length
    }
  }
})()

carrito.agregar('Teclado', 100)
carrito.agregar('Ratón', 50)

console.log(carrito.cantidad())  // 2
console.log(carrito.total())     // 177
console.log(carrito.productos)   // undefined: es privado
console.log(carrito.IVA)         // undefined: también
```

¿Cómo pueden `agregar` y `total` usar `productos` si la IIFE ya terminó de ejecutarse? Por los **closures**: cada función se llevó en su **mochila** las variables de donde nació. Y como la mochila solo la tienen esas funciones, **nadie más** puede llegar a `productos`.

Lo que consigues:

- **Una sola variable global** (`carrito`) en vez de muchas.
- **Datos privados** (`productos`, `IVA`) que solo cambian a través de los métodos que tú decides.
- **Funciones internas** (`calcularSubtotal`) que no se ven desde fuera.

## El patrón módulo revelador

Una variante muy popular es el **patrón módulo revelador** (*revealing module pattern*): escribes **todas** las funciones como funciones normales dentro de la IIFE y al final **"revelas"** las públicas en el `return`:

```js playground=revelador
const contador = (function () {
  let cuenta = 0

  function sumar() {
    cuenta++
  }

  function reiniciar() {
    cuenta = 0
  }

  function valor() {
    return cuenta
  }

  // De un vistazo: esto es lo público
  return { sumar, reiniciar, valor }
})()

contador.sumar()
contador.sumar()
console.log(contador.valor()) // 2
contador.reiniciar()
console.log(contador.valor()) // 0
```

La ventaja: el `return` del final funciona como un **índice**. Lees una línea y sabes qué ofrece el módulo.

## Pasarle dependencias

En el código antiguo verás IIFEs que **reciben parámetros**:

```js
;(function ($, window) {
  $('.boton').on('click', function () {
    window.alert('¡Clic!')
  })
})(jQuery, window)
```

Al final se pasan `jQuery` y `window`, y dentro se usan como `$` y `window`. Así el módulo dice **explícitamente** de qué depende, y dentro puedes usar `$` aunque otra librería de la página también quiera usar ese nombre. Es el antepasado de los `import`.

## Módulo vs fábrica: ¿una instancia o muchas?

En el post de closures viste `crearContador()`, una **función fábrica** (*factory*). Se parecen mucho, pero hay una diferencia clave:

```js playground=fabrica-vs-modulo
// Fábrica: una función que llamas cuando quieras → muchas instancias
function crearContador() {
  let cuenta = 0
  return { sumar: () => ++cuenta }
}

const a = crearContador()
const b = crearContador()
a.sumar()
a.sumar()
console.log(b.sumar()) // 1: cada uno tiene su propia cuenta

// Módulo: la función se ejecuta UNA vez → una sola instancia
const unico = (function () {
  let cuenta = 0
  return { sumar: () => ++cuenta }
})()

console.log(unico.sumar()) // 1
console.log(unico.sumar()) // 2
```

| | Patrón módulo (IIFE) | Función fábrica |
| --- | --- | --- |
| Se ejecuta | Una vez, al cargar | Cada vez que la llamas |
| Instancias | **Una** (como un Singleton) | **Las que quieras** |
| Úsalo para | Servicios únicos: la configuración, el carrito, un gestor de notificaciones | Crear muchos objetos parecidos: contadores, jugadores, tarjetas |

## Hoy: los módulos ES hacen lo mismo

Todo lo anterior era un **truco** para conseguir algo que el lenguaje no tenía. Desde ES2015, JavaScript tiene **módulos de verdad** (lo viste en el post de `import` y `export`), y cada archivo-módulo:

- Tiene **su propio ámbito**: lo que declaras en el nivel superior **no** es global.
- Solo comparte lo que **exportas**.
- Se ejecuta **una sola vez**, aunque lo importen diez archivos (como la IIFE).

El carrito, versión moderna:

```js
// carrito.js
const productos = []   // privado: no se exporta
const IVA = 0.18       // privado

function calcularSubtotal() {
  return productos.reduce((suma, p) => suma + p.precio, 0)
}

export function agregar(nombre, precio) {
  productos.push({ nombre, precio })
}

export function total() {
  return calcularSubtotal() * (1 + IVA)
}

export function cantidad() {
  return productos.length
}
```

```js
// app.js
import { agregar, total } from './carrito.js'

agregar('Teclado', 100)
console.log(total()) // 118
```

```html
<script type="module" src="app.js"></script>
```

Mismo resultado: datos privados, una interfaz pública clara y ninguna variable global. Pero **sin paréntesis raros**, y con la ventaja de que las herramientas (el editor, Vite, ESLint) entienden qué depende de qué.

**Regla práctica:** en código nuevo, usa **módulos ES**. El patrón módulo es para **entender** código existente.

### ¿Y las clases con campos privados?

Otra forma moderna de tener datos privados son los **campos privados** de las clases, con `#`:

```js playground=clase-privada
class Carrito {
  #productos = []

  agregar(nombre, precio) {
    this.#productos.push({ nombre, precio })
  }

  cantidad() {
    return this.#productos.length
  }
}

const carrito = new Carrito()
carrito.agregar('Teclado', 100)
console.log(carrito.cantidad())  // 1
console.log(carrito.productos)   // undefined
```

Úsala cuando necesites **muchas instancias** con datos privados (como la fábrica), y los módulos ES cuando necesites **una** pieza con su interfaz pública.

## Dónde lo vas a seguir viendo

- **Código heredado** (*legacy*) de webs y empresas con años de historia.
- **Plugins de jQuery** y librerías antiguas.
- **El código que generan las herramientas**: si abres el JavaScript final que produce un empaquetador como Vite o webpack, a menudo verás todo envuelto en una IIFE. Es la forma de que el resultado funcione en cualquier página sin ensuciar el ámbito global.
- **Fragmentos que pegas en una web ajena** (por ejemplo, el script de un chat o de analítica): suelen ir en una IIFE para no chocar con el código de esa web.

## Tu turno

1. Convierte este código global en un módulo con el patrón módulo revelador, de forma que `tareas` sea privada y solo se pueda usar `agregar`, `completar` y `pendientes`:

```js playground=ejercicio
var tareas = []

function agregar(texto) {
  tareas.push({ texto, hecha: false })
}

function completar(indice) {
  tareas[indice].hecha = true
}

function pendientes() {
  return tareas.filter((t) => !t.hecha).length
}

agregar('Estudiar closures')
agregar('Leer sobre la IIFE')
completar(0)
console.log(pendientes()) // 1
```

<!-- solucion: Ver la solución -->

```js playground=solucion
const listaTareas = (function () {
  const tareas = []

  function agregar(texto) {
    tareas.push({ texto, hecha: false })
  }

  function completar(indice) {
    tareas[indice].hecha = true
  }

  function pendientes() {
    return tareas.filter((t) => !t.hecha).length
  }

  return { agregar, completar, pendientes }
})()

listaTareas.agregar('Estudiar closures')
listaTareas.agregar('Leer sobre la IIFE')
listaTareas.completar(0)
console.log(listaTareas.pendientes()) // 1
console.log(listaTareas.tareas)       // undefined: privada
```

Ahora solo hay **una** variable global (`listaTareas`) y nadie puede vaciar el array desde fuera.

<!-- /solucion -->

2. Haz la misma conversión, pero con módulos ES: un archivo `tareas.js` que exporte las tres funciones y un `app.js` que las importe. Cárgalo con `<script type="module">` (recuerda que necesitas un servidor local, como Live Server).
3. Responde sin ejecutar: si dos archivos distintos hacen `import { agregar } from './carrito.js'`, ¿comparten el mismo array `productos` o cada uno tiene el suyo? ¿Y si usaras una función fábrica?

<!-- solucion: Ver la respuesta -->

Con el **módulo**, lo **comparten**: un módulo se ejecuta una sola vez y todos los que lo importan reciben las mismas funciones, con la misma mochila (y el mismo `productos`). Con una **fábrica**, cada llamada a `crearCarrito()` crearía un array nuevo, así que cada uno tendría el suyo.

<!-- /solucion -->

## Errores comunes

- **Olvidar los paréntesis de alrededor**: `function () { ... }()` da un error de sintaxis. Tiene que ser `(function () { ... })()`.
- **Olvidar los paréntesis del final**: `(function () { ... })` define la función, pero **no la ejecuta**.
- **El punto y coma que falta**: si escribes sin punto y coma (como en este blog) y la línea anterior no termina en `;`, JavaScript puede "pegar" la IIFE a esa línea: `const a = 1` seguido de `(function () {})()` se interpreta como `1(function () {})()` → *TypeError: 1 is not a function*. Por eso se empieza con `;(`.
- **Creer que la IIFE crea varias instancias**: se ejecuta una sola vez. Si necesitas muchas, usa una fábrica o una clase.
- **Usar el patrón módulo en un proyecto nuevo** que ya tiene módulos ES (Vite, Node moderno). Usa `import` y `export`.
- **Pensar que "privado" significa "secreto"**: todo el código del frontend se puede leer en el navegador. Lo privado evita errores y choques, no protege contraseñas.

## Para profundizar

- [IIFE en MDN](https://developer.mozilla.org/es/docs/Glossary/IIFE)
- [Módulos de JavaScript en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Modules)

En resumen: cuando todo era **global**, los archivos chocaban entre sí. La **IIFE** (`;(function () { ... })()`) encierra el código en una función que se ejecuta al momento, y el **patrón módulo** hace que devuelva un objeto con lo **público**, mientras los **closures** mantienen el resto **privado**. La variante **reveladora** lista lo público en el `return`. Se ejecuta **una vez** (una instancia), a diferencia de una **fábrica**. Hoy, los **módulos ES** con `import` y `export` hacen lo mismo de forma nativa: úsalos en código nuevo y guarda la IIFE para entender el código que ya existe.
