---
title: 'Operadores lógicos en JavaScript: &&, ||, ! y el cortocircuito'
description: 'Lo que pasa de verdad cuando escribes && o ||: devuelven valores, no solo true o false. Cortocircuito, precedencia, leyes de De Morgan, !! y los operadores ||=, &&= y ??=.'
date: 2026-12-15
series: javascript
tags: [JavaScript, Fundamentos]
draft: false
---

En el post de condicionales usamos `&&`, `||` y `!` para combinar condiciones dentro de un `if`. Con eso ya puedes programar mucho, pero tarde o temprano verás código como este y te preguntarás qué está pasando:

```js
const nombre = usuario.nombre || 'Invitado'
usuario.esAdmin && mostrarPanel()
```

No hay ningún `if`, y aun así el código "decide". Para entenderlo hay que saber dos cosas: **qué devuelven** de verdad estos operadores y **cuándo dejan de evaluar** (el famoso *cortocircuito*).

## Repaso rápido: las tablas de verdad

Una **tabla de verdad** muestra el resultado de un operador para todas las combinaciones posibles de `true` y `false`:

| `a` | `b` | `a && b` (y) | `a \|\| b` (o) |
| --- | --- | --- | --- |
| `true` | `true` | `true` | `true` |
| `true` | `false` | `false` | `true` |
| `false` | `true` | `false` | `true` |
| `false` | `false` | `false` | `false` |

- **`&&`** solo da `true` si **las dos** partes son verdaderas.
- **`||`** da `true` si **al menos una** es verdadera.
- **`!`** le da la vuelta a un valor: `!true` es `false` y `!false` es `true`.

```js playground=tablas
const tieneStock = true
const pagoAprobado = false

console.log(tieneStock && pagoAprobado) // false: falta el pago
console.log(tieneStock || pagoAprobado) // true: con una basta
console.log(!pagoAprobado)              // true
```

## `&&` y `||` no devuelven `true` o `false`: devuelven un valor

Aquí está la parte que casi nadie explica al principio. Con booleanos todo cuadra, pero mira qué pasa con otros valores:

```js playground=valores
console.log('Ana' || 'Invitado')  // 'Ana'
console.log('' || 'Invitado')     // 'Invitado'
console.log('Ana' && 'Bienvenida') // 'Bienvenida'
console.log(0 && 'Bienvenida')     // 0
```

No salió ningún `true` ni `false`. La regla real es esta (recuerda que *falsy* son `false`, `0`, `''`, `null`, `undefined` y `NaN`; todo lo demás es *truthy*):

- **`a || b`**: si `a` es truthy, devuelve **`a`**. Si no, devuelve **`b`**.
- **`a && b`**: si `a` es falsy, devuelve **`a`**. Si no, devuelve **`b`**.

Dicho de forma más fácil de recordar:

- `||` devuelve **el primer valor truthy** que encuentra (o el último, si ninguno lo es).
- `&&` devuelve **el primer valor falsy** que encuentra (o el último, si todos son truthy).

Dentro de un `if` no notas la diferencia, porque el `if` convierte el resultado a `true` o `false` igualmente. Fuera de un `if`, sí.

## El cortocircuito: JavaScript deja de evaluar en cuanto sabe la respuesta

Piensa en `&&`: si la primera parte es falsa, el resultado ya va a ser falso, mire lo que mire después. Así que JavaScript **ni siquiera evalúa** la segunda parte. Con `||` pasa al revés: si la primera parte es verdadera, ya está, la segunda se ignora.

A esto se le llama **evaluación en cortocircuito** (*short-circuit evaluation*). Se ve muy claro con funciones que escriben en la consola:

```js playground=cortocircuito
function comprobarStock() {
  console.log('Comprobando stock...')
  return true
}

const usuarioLogueado = false

// usuarioLogueado es false: comprobarStock() NUNCA se ejecuta
if (usuarioLogueado && comprobarStock()) {
  console.log('Puedes comprar')
}

console.log('---')

// true || ...: tampoco hace falta mirar la segunda parte
if (true || comprobarStock()) {
  console.log('Entró sin comprobar stock')
}
```

En la consola solo verás `---` y `Entró sin comprobar stock`. El mensaje "Comprobando stock..." no aparece ninguna vez.

### Para qué sirve: evitar errores

El cortocircuito te protege de errores como `Cannot read properties of null`. Si la primera condición falla, la segunda (la peligrosa) no se ejecuta:

```js playground=proteger
const carrito = null

// Sin protección, carrito.length lanzaría un error porque carrito es null
if (carrito && carrito.length > 0) {
  console.log('Tienes productos en el carrito')
} else {
  console.log('Tu carrito está vacío')
}
```

Hoy en día esto se escribe más corto con optional chaining (`carrito?.length > 0`), que veremos en su propio post. Pero la idea de fondo es la misma.

## Patrones que verás en código real

### Valor por defecto con `||`

```js playground=defecto
function saludar(nombre) {
  const quien = nombre || 'Invitado'
  console.log(`Hola, ${quien}`)
}

saludar('Lucía') // Hola, Lucía
saludar('')      // Hola, Invitado
saludar()        // Hola, Invitado
```

Cuidado: `||` reemplaza **cualquier** valor falsy, incluido el `0`. Si `0` es un valor válido (una cantidad, un precio, una nota), usa **`??`**, que solo reemplaza `null` y `undefined`:

```js playground=defecto-cero
const descuento = 0

console.log(descuento || 10) // 10 ❌ el descuento era 0 y lo perdimos
console.log(descuento ?? 10) // 0 ✅
```

### Ejecutar algo solo si se cumple una condición con `&&`

```js playground=guardia
const esAdmin = true

esAdmin && console.log('Mostrando panel de administración')
```

Funciona porque, si `esAdmin` es falsy, `&&` se detiene y no ejecuta lo de la derecha. Lo vas a ver muchísimo en **React** para mostrar un elemento solo si se cumple algo (`{hayErrores && <p>Revisa el formulario</p>}`).

Para código normal, un `if` suele leerse mejor. Usa este truco solo cuando sea corto y claro.

## `!!`: convertir cualquier valor a booleano

Un `!` convierte el valor a booleano **y** le da la vuelta. Si pones dos, la vuelta se deshace y te queda el booleano "real" del valor:

```js playground=doble-negacion
console.log(!!'hola') // true
console.log(!!'')     // false
console.log(!!0)      // false
console.log(!![])     // true: un array vacío es truthy

const nombre = 'Ana'
const tieneNombre = !!nombre
console.log(tieneNombre) // true
```

Hace lo mismo que `Boolean(valor)`. Elige el que te resulte más legible; `Boolean(valor)` es más fácil de entender si estás empezando.

## Precedencia: `&&` va antes que `||`

Igual que en matemáticas la multiplicación va antes que la suma, en JavaScript **`!` se evalúa primero, luego `&&` y al final `||`**.

```js playground=precedencia
const esVip = true
const tieneCupon = false
const totalAlto = false

// Se lee como: esVip || (tieneCupon && totalAlto)
console.log(esVip || tieneCupon && totalAlto)   // true

// Con paréntesis cambias el orden
console.log((esVip || tieneCupon) && totalAlto) // false
```

Las dos líneas parecen iguales y dan resultados distintos. La regla práctica: **si mezclas `&&` y `||`, pon paréntesis siempre**, aunque no hagan falta. Tu yo del futuro te lo agradecerá.

## Leyes de De Morgan: negar una condición compuesta

A veces necesitas la condición **contraria** a una que ya tienes. Las **leyes de De Morgan** te dicen cómo hacerlo sin equivocarte:

- `!(a && b)` es lo mismo que `!a || !b`
- `!(a || b)` es lo mismo que `!a && !b`

Es decir: al meter el `!` dentro del paréntesis, **cada parte se niega y el `&&` se convierte en `||`** (y al revés).

```js playground=de-morgan
const tieneStock = true
const pagoAprobado = false

// "No se puede completar el pedido" = no (hay stock y el pago está aprobado)
const noSePuede1 = !(tieneStock && pagoAprobado)
// lo mismo: no hay stock o el pago no está aprobado
const noSePuede2 = !tieneStock || !pagoAprobado

console.log(noSePuede1, noSePuede2) // true true
```

Te servirá sobre todo para **simplificar** condiciones llenas de `!` y para entender por qué un `if` no hace lo que esperabas.

## Asignación lógica: `||=`, `&&=` y `??=`

Desde ES2021 existen tres atajos que combinan un operador lógico con una asignación:

| Atajo | Equivale a | Asigna cuando... |
| --- | --- | --- |
| `a \|\|= b` | `a \|\| (a = b)` | `a` es falsy |
| `a &&= b` | `a && (a = b)` | `a` es truthy |
| `a ??= b` | `a ?? (a = b)` | `a` es `null` o `undefined` |

```js playground=asignacion
const config = { tema: '', idioma: 'es', volumen: 0 }

config.tema ||= 'oscuro'    // '' es falsy: se asigna 'oscuro'
config.idioma &&= 'en'      // 'es' es truthy: se cambia a 'en'
config.volumen ??= 50       // 0 no es null ni undefined: se queda en 0
config.moneda ??= 'PEN'     // no existía (undefined): se asigna 'PEN'

console.log(config)
```

El más útil en el día a día es **`??=`**: rellena lo que falta sin pisar los valores que sí existen, aunque sean `0` o `''`.

## Tu turno

Antes de ejecutarlo, escribe en un papel qué crees que va a salir en cada línea. Luego compruébalo:

```js playground=ejercicio
console.log('' || 'vacío')
console.log('hola' && 'adiós')
console.log(null && 'nunca')
console.log(0 || null || 'por fin')
console.log(!!'false')
console.log(true || false && false)
console.log((true || false) && false)
console.log(0 ?? 5)
```

Pista: la línea con `'false'` (entre comillas) tiene trampa. Es un texto, no un booleano.

## Errores comunes

- **Pensar que `&&` y `||` siempre devuelven `true` o `false`.** Devuelven uno de los dos valores. `'Ana' || 'Invitado'` es `'Ana'`, no `true`.
- **Usar `||` para valores por defecto cuando `0` o `''` son válidos.** Usa `??`.
- **Mezclar `&&` y `||` sin paréntesis.** `&&` se evalúa primero y el resultado puede sorprenderte.
- **Negar mal una condición compuesta.** `!(a && b)` no es `!a && !b`: es `!a || !b`.
- **Abusar de `condicion && accion()`.** Si la línea se vuelve difícil de leer, usa un `if`.

## Para profundizar

- [Operador AND lógico (`&&`) en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Operators/Logical_AND)
- [Operador OR lógico (`||`) en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Operators/Logical_OR)
- [Operador NOT lógico (`!`) en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Operators/Logical_NOT)
- [Precedencia de operadores en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Operators/Operator_precedence)

En resumen: **`||` devuelve el primer valor truthy** y **`&&` el primer valor falsy**, y los dos **dejan de evaluar en cuanto saben la respuesta** (cortocircuito). Eso permite poner valores por defecto, protegerte de errores y ejecutar código solo si se cumple algo. Recuerda que **`&&` va antes que `||`** (usa paréntesis), que **De Morgan** te ayuda a negar condiciones y que **`??` y `??=`** son la opción segura cuando `0` o `''` son valores válidos.
