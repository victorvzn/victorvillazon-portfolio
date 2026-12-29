---
title: 'Buenas prácticas de JavaScript moderno: 12 reglas que te pedirán en el code review'
description: 'Las buenas prácticas de JavaScript que más se comentan en una revisión de código: const antes que let, === siempre, nada de globales, no mutar, ?? en vez de ||, objetos de opciones, async/await bien usado, errores de verdad, métodos de array, y ESLint y Prettier para que lo revise una herramienta.'
date: 2026-12-29
series: javascript
tags: [JavaScript, Buenas prácticas, ES6, Código limpio, Intermedio]
draft: false
---

Tu primer pull request en un equipo vuelve con quince comentarios: "usa `const`", "esto muta el array original", "falta el `await`", "¿por qué `||` y no `??`?". Nada está **roto**, pero el código podría ser más claro, más seguro y más fácil de mantener.

En el post de código limpio viste reglas que valen para cualquier lenguaje (nombres, funciones pequeñas, retornos tempranos). Este es su complemento: las **buenas prácticas propias de JavaScript moderno**, con el antes y el después de cada una. Muchas ya las has visto en su propio post; aquí las tienes juntas, como una lista para repasar antes de pedir una revisión.

## 1. `const` por defecto, `let` si cambia, `var` nunca

```js
// ❌
var precio = 100
var nombre = 'Teclado'

// ✅
const nombre = 'Teclado' // no se va a reasignar
let precio = 100         // más abajo cambia
precio = precio * 0.9
```

`const` le dice a quien lee: "esto no cambia, no tienes que seguirle la pista". Y `var` tiene trampas (ignora los bloques `{}`, se puede usar antes de declararse) que ya viste en el post de `let`, `const` y `var`.

Ojo: `const` impide **reasignar** la variable, no **modificar** el objeto o array al que apunta. `const lista = []` y luego `lista.push(1)` funciona.

## 2. Compara siempre con `===`

```js playground=igualdad
console.log(0 == '')         // true 😬
console.log(null == undefined) // true
console.log('1' == 1)        // true

console.log(0 === '')        // false ✅
console.log('1' === 1)       // false ✅
```

`==` convierte los tipos antes de comparar (la **coerción**), con reglas difíciles de recordar. `===` compara valor **y** tipo. Usa siempre `===` y `!==`. El post de igualdad y coerción tiene todos los detalles.

## 3. No ensucies el ámbito global

```js
// ❌ En un <script> normal, esto crea variables globales
let usuarioActual = null
function iniciarSesion() { /* ... */ }

// ✅ Usa módulos: cada archivo tiene su propio ámbito
// <script type="module" src="app.js"></script>
export function iniciarSesion() { /* ... */ }
```

Las variables globales chocan entre archivos y cualquiera las puede cambiar (lo viste en el post del patrón módulo). Con **módulos ES**, lo que no exportas es privado de ese archivo.

## 4. No mutes lo que no es tuyo

**Mutar** es cambiar un objeto o array ya existente. El problema es que otras partes del código pueden estar usando **ese mismo** objeto:

```js playground=mutar
const precios = [30, 10, 20]

// ❌ sort() ordena el array ORIGINAL
function ordenarMal(lista) {
  return lista.sort((a, b) => a - b)
}

// ✅ toSorted() devuelve una copia ordenada
function ordenarBien(lista) {
  return lista.toSorted((a, b) => a - b)
}

console.log(ordenarBien(precios), precios) // [10, 20, 30] [30, 10, 20]
console.log(ordenarMal(precios), precios)  // [10, 20, 30] [10, 20, 30] 😬 cambió el original
```

Lo mismo con los objetos: crea uno nuevo con el **spread** en vez de modificar el que te pasan.

```js
// ❌ Cambia el objeto de quien llamó a la función
function marcarHecha(tarea) {
  tarea.hecha = true
  return tarea
}

// ✅ Devuelve un objeto nuevo
function marcarHecha(tarea) {
  return { ...tarea, hecha: true }
}
```

Métodos que **mutan** y su alternativa que **no**: `sort` → `toSorted`, `reverse` → `toReversed`, `splice` → `toSpliced`, `push` → `[...lista, nuevo]`. Para copiar un objeto con objetos dentro, `structuredClone(objeto)`. Más en los posts de funciones puras y de arrays sin mutar.

## 5. `??` para valores por defecto, no `||`

```js playground=nullish
const config = { volumen: 0, nombre: '' }

// ❌ || trata 0 y '' como "vacíos"
console.log(config.volumen || 50) // 50 😬 el usuario puso 0
console.log(config.nombre || 'Anónimo') // 'Anónimo'

// ✅ ?? solo usa el valor por defecto si es null o undefined
console.log(config.volumen ?? 50) // 0
console.log(config.nombre ?? 'Anónimo') // ''
```

Y para acceder a propiedades que pueden no existir, **`?.`** (encadenamiento opcional):

```js playground=opcional
const usuario = { nombre: 'Ana' }

// ❌ usuario.direccion.ciudad → TypeError: Cannot read properties of undefined
// ✅
console.log(usuario.direccion?.ciudad ?? 'Sin ciudad') // 'Sin ciudad'
```

Úsalo cuando el dato **puede** faltar de verdad, no para tapar errores: si `usuario` siempre debería existir, que falle te ayuda a encontrar el problema.

## 6. Parámetros claros: valores por defecto y objetos de opciones

```js
// ❌ ¿Qué significan true, false y 3?
crearBoton('Enviar', true, false, 3)

// ✅ Un objeto con nombres
crearBoton({ texto: 'Enviar', primario: true, deshabilitado: false, tamano: 3 })
```

Y en la definición, **desestructura** con valores por defecto:

```js playground=opciones
function crearBoton({ texto, primario = false, deshabilitado = false, tamano = 2 } = {}) {
  return `<button class="${primario ? 'primario' : ''} t${tamano}" ${deshabilitado ? 'disabled' : ''}>${texto}</button>`
}

console.log(crearBoton({ texto: 'Enviar', primario: true }))
console.log(crearBoton({ texto: 'Cancelar' }))
```

- El orden de las opciones da igual.
- Las opcionales tienen su valor por defecto a la vista.
- El `= {}` del final evita un error si llaman a la función sin argumentos.

Regla práctica: con **más de dos o tres parámetros**, o con **booleanos**, usa un objeto.

## 7. `async`/`await` bien usado

Tres errores muy típicos:

```js
// ❌ Falta el await: "datos" es una promesa, no los datos
async function cargar() {
  const datos = fetch('/api/productos')
  console.log(datos) // Promise { <pending> }
}

// ❌ Peticiones independientes, una detrás de otra (el doble de lento)
const usuario = await obtenerUsuario()
const productos = await obtenerProductos()

// ✅ Independientes → a la vez, con Promise.all
const [usuario, productos] = await Promise.all([obtenerUsuario(), obtenerProductos()])
```

Y el tercero: **no gestionar los errores**. Un `await` que falla lanza una excepción; si nadie la captura, la app se queda a medias:

```js playground=async
function obtenerProductos() {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('El servidor no responde')), 300)
  })
}

async function mostrarProductos() {
  try {
    const productos = await obtenerProductos()
    console.log(productos)
  } catch (error) {
    console.log('No se pudieron cargar los productos:', error.message)
  }
}

mostrarProductos()
```

Recuerda también que `fetch` **no** lanza error con un 404 o un 500: comprueba `respuesta.ok` (está en el post de errores con `cause` y `fetch`).

## 8. Lanza errores de verdad (y no te los tragues)

```js
// ❌ Lanzar un texto: sin pila de llamadas, sin tipo
throw 'Precio inválido'

// ✅ Lanzar un Error
throw new Error('El precio debe ser mayor que 0')
```

Y el peor de todos, el `catch` vacío:

```js
// ❌ El error desaparece y nadie sabrá por qué la app no funciona
try {
  guardarPedido(pedido)
} catch (error) {}

// ✅ Haz algo con él: mostrar un mensaje, registrarlo, relanzarlo
try {
  guardarPedido(pedido)
} catch (error) {
  console.error('No se pudo guardar el pedido', error)
  mostrarAviso('No pudimos guardar tu pedido. Inténtalo de nuevo.')
}
```

## 9. Métodos de array cuando dicen qué haces

```js playground=arrays
const productos = [
  { nombre: 'Teclado', precio: 100, stock: 3 },
  { nombre: 'Ratón', precio: 50, stock: 0 },
  { nombre: 'Monitor', precio: 300, stock: 5 }
]

// ❌ Un for que hay que leer entero para entender
const nombresDisponibles = []
for (let i = 0; i < productos.length; i++) {
  if (productos[i].stock > 0) {
    nombresDisponibles.push(productos[i].nombre)
  }
}

// ✅ Se lee como una frase: "filtra los que tienen stock y quédate con el nombre"
const disponibles = productos
  .filter((p) => p.stock > 0)
  .map((p) => p.nombre)

console.log(disponibles) // ['Teclado', 'Monitor']
console.log(productos.find((p) => p.precio > 200)?.nombre) // 'Monitor'
console.log(productos.some((p) => p.stock === 0))         // true
```

Elige el método que **dice** lo que haces: `filter` (quedarse con algunos), `map` (transformar cada uno), `find` (el primero que cumple), `some` / `every` (¿alguno? / ¿todos?), `reduce` (combinar en un valor). Un `for...of` sigue siendo perfecto cuando necesitas `break` o `await` dentro del bucle.

## 10. Template literals en vez de concatenar

```js
// ❌
const mensaje = 'Hola, ' + nombre + '. Tienes ' + cantidad + ' productos en el carrito.'

// ✅
const mensaje = `Hola, ${nombre}. Tienes ${cantidad} productos en el carrito.`
```

Y cuando inserten datos **del usuario** en el HTML, no uses `innerHTML` con un template literal: usa `textContent` o crea los elementos (es la forma de evitar ataques XSS; está en el post de seguridad en el frontend).

## 11. Funciones con una sola responsabilidad y sin efectos sorpresa

Una función llamada `calcularTotal` debería **calcular un total**, no además guardar en `localStorage`, cambiar el DOM y enviar un evento de analítica.

```js
// ❌ Calcula y, de paso, toca el DOM
function calcularTotal(productos) {
  const total = productos.reduce((suma, p) => suma + p.precio, 0)
  document.querySelector('#total').textContent = total
  return total
}

// ✅ Calcular por un lado, pintar por otro
function calcularTotal(productos) {
  return productos.reduce((suma, p) => suma + p.precio, 0)
}

function pintarTotal(total) {
  document.querySelector('#total').textContent = total
}

pintarTotal(calcularTotal(productos))
```

La nueva `calcularTotal` es una **función pura**: con los mismos datos devuelve siempre lo mismo y no cambia nada fuera. Es fácil de probar y de reutilizar (por ejemplo, en el servidor, donde no hay DOM).

## 12. Deja que una herramienta revise lo repetitivo: ESLint y Prettier

Muchas de las reglas anteriores las puede comprobar una herramienta, **antes** de que lo haga una persona:

- **ESLint** encuentra **problemas**: variables sin usar, `var`, `==`, un `await` olvidado en ciertos casos...
- **Prettier** se encarga del **formato**: espacios, comillas, saltos de línea. Se acabaron las discusiones sobre comillas simples o dobles.

En tu proyecto (necesitas un `package.json`; si no lo tienes, `npm init -y`):

```bash
npm init @eslint/config@latest
```

El asistente te hace unas preguntas (¿JavaScript o TypeScript?, ¿navegador o Node?...) y crea un archivo `eslint.config.mjs`. Puedes añadirle reglas:

```js
import js from '@eslint/js'
import globals from 'globals'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    files: ['**/*.{js,mjs}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: 'error'
    }
  }
])
```

Y Prettier:

```bash
npm install --save-dev --exact prettier
```

Crea un archivo `.prettierrc` con tus preferencias (estas son las de este blog):

```json
{
  "semi": false,
  "singleQuote": true
}
```

Ejecútalos:

```bash
npx eslint .            # muestra los problemas
npx prettier . --write  # formatea todos los archivos
```

Lo mejor: instala las extensiones de **ESLint** y **Prettier** en tu editor y activa **"formatear al guardar"**. Verás los problemas subrayados mientras escribes. Si usas los dos juntos, instala también `eslint-config-prettier`, que desactiva las reglas de formato de ESLint para que no se peleen con Prettier.

## Checklist antes de pedir una revisión

- [ ] ¿Hay algún `var`? ¿Algún `let` que podría ser `const`?
- [ ] ¿Todas las comparaciones usan `===` / `!==`?
- [ ] ¿Creo variables globales sin querer?
- [ ] ¿Alguna función modifica un objeto o array que le han pasado?
- [ ] ¿Uso `||` para valores por defecto donde `0` o `''` son válidos?
- [ ] ¿Alguna función tiene muchos parámetros sueltos o booleanos?
- [ ] ¿Falta algún `await`? ¿Hay peticiones independientes que podrían ir con `Promise.all`?
- [ ] ¿Algún `catch` vacío o algún `throw` con un texto?
- [ ] ¿ESLint y Prettier pasan sin avisos?

## Tu turno

Este código funciona, pero tiene al menos **ocho** problemas de esta lista. Encuéntralos y reescríbelo:

```js playground=ejercicio
var IVA = 0.18

function procesarPedido(productos, descuento, enviar) {
  productos.sort(function (a, b) { return a.precio - b.precio })
  var total = 0
  for (var i = 0; i < productos.length; i++) {
    total = total + productos[i].precio
  }
  descuento = descuento || 10
  total = total - total * descuento / 100
  if (enviar == true) {
    console.log('Enviando pedido de ' + productos.length + ' productos')
  }
  return total * (1 + IVA)
}

const carrito = [{ nombre: 'Teclado', precio: 100 }, { nombre: 'Ratón', precio: 50 }]
console.log(procesarPedido(carrito, 0, true))
console.log(carrito)
```

<!-- solucion: Ver una solución -->

```js playground=solucion
const IVA = 0.18

function calcularTotal(productos, { descuento = 10 } = {}) {
  const subtotal = productos.reduce((suma, p) => suma + p.precio, 0)
  const conDescuento = subtotal - (subtotal * descuento) / 100
  return conDescuento * (1 + IVA)
}

function avisarEnvio(productos) {
  console.log(`Enviando pedido de ${productos.length} productos`)
}

const carrito = [{ nombre: 'Teclado', precio: 100 }, { nombre: 'Ratón', precio: 50 }]
console.log(calcularTotal(carrito, { descuento: 0 })) // 177
avisarEnvio(carrito)
console.log(carrito) // sin cambios
```

Lo que se ha corregido:

1. **`var` → `const`** en todas las variables.
2. El **`sort` mutaba** el carrito original, y además no servía para nada: para sumar no hace falta ordenar. Eliminado.
3. El **`for` con acumulador** → `reduce`, que dice "combina en un solo valor".
4. **Reasignar un parámetro** (`descuento = ...`) → valor por defecto en la desestructuración.
5. **`descuento || 10`** convertía el `0` del usuario en un 10 %: era un **bug**. Con un valor por defecto (que, como `??`, solo actúa si es `undefined`), el `0` se respeta.
6. **Booleano suelto** (`true`) → la opción con nombre `{ descuento: 0 }`, y el envío pasa a ser una función aparte.
7. **`==`** → ya no hace falta comparar: en la versión nueva, avisar del envío es una decisión de quien llama.
8. **Concatenación** → template literal.
9. **La función hacía dos cosas** (calcular y enviar) → separadas en `calcularTotal` y `avisarEnvio`.

<!-- /solucion -->

## Errores comunes

- **Aplicar las reglas sin entenderlas**: `const` no hace inmutable un objeto, y `?.` no es para esconder errores que deberían saltar.
- **Reescribir todo un archivo antiguo** de golpe en un pull request que trataba de otra cosa. Mejora lo que tocas, y deja las limpiezas grandes para un PR aparte.
- **Discutir el formato en las revisiones**: para eso está Prettier.
- **Desactivar las reglas de ESLint** con `// eslint-disable` en vez de arreglar el problema. Si una regla no encaja con tu equipo, cámbiala en la configuración, para todos.
- **Convertir cualquier `for` en una cadena de cinco métodos** que nadie entiende. La regla es **claridad**, no "nunca uses `for`".

## Para profundizar

- [Guía de JavaScript en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide)
- [Primeros pasos con ESLint (documentación oficial, en inglés)](https://eslint.org/docs/latest/use/getting-started)

En resumen: **`const`** por defecto y nunca `var`; **`===`** siempre; **módulos** en vez de globales; **no mutes** lo que te pasan (`toSorted`, spread); **`??`** y **`?.`** para valores que pueden faltar; **objetos de opciones** con valores por defecto; **`await`** sin olvidos, **`Promise.all`** para lo independiente y **`try/catch`** para los errores; **`throw new Error`** y nunca un `catch` vacío; **métodos de array** que dicen lo que haces; **funciones** con una sola responsabilidad; y **ESLint** y **Prettier** para que lo repetitivo lo revise una herramienta.
