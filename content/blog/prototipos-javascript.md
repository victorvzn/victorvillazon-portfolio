---
title: 'Prototipos en JavaScript: lo que hay debajo de las clases'
description: 'Qué es un prototipo, cómo funciona la cadena de prototipos, qué hace realmente new, cómo se escribían las "clases" antes de ES6 y por qué class es una forma más cómoda de escribir lo mismo.'
date: 2026-12-07
series: javascript
tags: [JavaScript, POO, Prototipos]
draft: false
---

En el artículo de clases creamos productos con `class`, `constructor` y `extends`. Funciona, pero hay algo curioso: JavaScript no tenía clases hasta 2015 (ES6), y aun así ya se programaba con objetos y herencia desde los años 90. ¿Cómo?

Con **prototipos**. Y lo más interesante: `class` **no reemplazó** a los prototipos. Por debajo, una clase sigue siendo un prototipo. Entender esto te explica por qué `[1, 2, 3].map` existe, qué hace de verdad `new` y te prepara para una pregunta muy típica de entrevista.

## La pregunta de partida: ¿de dónde sale map?

Crea un array y pide sus propiedades:

```js playground=de-donde
const numeros = [1, 2, 3]

console.log(Object.keys(numeros))       // ['0', '1', '2']
console.log(numeros.map(n => n * 2))    // [2, 4, 6]
console.log(Object.hasOwn(numeros, 'map')) // false: map NO está en el array
```

- **`Object.keys`** devuelve las propiedades **propias** de un objeto: solo los índices.
- **`Object.hasOwn(objeto, 'clave')`** dice si la propiedad es **propia** (está en el objeto mismo).

Entonces, si `map` no está en `numeros`, ¿por qué `numeros.map` funciona? Porque JavaScript lo **busca en otro sitio**: en el **prototipo** del array.

## Qué es un prototipo

Todo objeto en JavaScript tiene un enlace oculto a **otro objeto**, su **prototipo**. Cuando pides una propiedad que el objeto no tiene, JavaScript la busca en su prototipo. Si tampoco está, busca en el prototipo del prototipo, y así hasta llegar al final (`null`).

Ese recorrido se llama **cadena de prototipos** (*prototype chain*).

Puedes ver el prototipo de un objeto con **`Object.getPrototypeOf`**:

```js playground=cadena
const numeros = [1, 2, 3]

const proto1 = Object.getPrototypeOf(numeros)
const proto2 = Object.getPrototypeOf(proto1)
const proto3 = Object.getPrototypeOf(proto2)

console.log(proto1 === Array.prototype)  // true
console.log(proto2 === Object.prototype) // true
console.log(proto3)                      // null: fin de la cadena

console.log(Object.hasOwn(Array.prototype, 'map'))       // true: aquí vive map
console.log(Object.hasOwn(Object.prototype, 'toString')) // true: aquí vive toString
```

La cadena del array queda así:

```text
numeros  →  Array.prototype  →  Object.prototype  →  null
(0, 1, 2)   (map, filter, push…)  (toString, hasOwnProperty…)
```

Por eso cualquier array tiene `map` **y también** `toString`: los encuentra subiendo por la cadena. Todos los arrays **comparten** el mismo `Array.prototype`, así que `map` existe **una sola vez** en memoria, no una vez por array.

## Crear objetos con un prototipo: Object.create

La forma más directa de ver los prototipos en acción es **`Object.create(proto)`**: crea un objeto vacío cuyo prototipo es `proto`.

```js playground=object-create
const animal = {
  saludar() {
    return `Hola, soy ${this.nombre}`
  }
}

const perro = Object.create(animal)
perro.nombre = 'Toby'

console.log(perro.saludar())                       // 'Hola, soy Toby'
console.log(Object.hasOwn(perro, 'saludar'))       // false: lo hereda
console.log(Object.getPrototypeOf(perro) === animal) // true
```

`perro` no tiene `saludar`, pero lo encuentra en `animal`. Y dentro de `saludar`, **`this` es `perro`**, porque `this` depende de **quién llama** al método (`perro.saludar()`), no de dónde esté guardado.

## Sombrear una propiedad (shadowing)

Si el objeto tiene una propiedad **con el mismo nombre** que su prototipo, gana la del objeto. La búsqueda se detiene en cuanto encuentra algo:

```js playground=shadowing
const animal = {
  sonido: '...',
  hablar() {
    return `${this.nombre} dice ${this.sonido}`
  }
}

const gato = Object.create(animal)
gato.nombre = 'Michi'
console.log(gato.hablar()) // 'Michi dice ...'  (sonido viene de animal)

gato.sonido = 'miau'       // se crea en gato, NO cambia animal
console.log(gato.hablar()) // 'Michi dice miau'
console.log(animal.sonido) // '...'  animal sigue igual
```

Importante: **asignar** (`gato.sonido = 'miau'`) siempre crea o cambia la propiedad **en el propio objeto**. Nunca modifica el prototipo. Leer sube por la cadena; escribir no.

## Antes de class: funciones constructoras

Antes de ES6, las "clases" se escribían con una **función constructora** (una función normal que se llama con `new`) y se ponían los métodos en su propiedad **`prototype`**:

```js playground=constructora
function Producto(nombre, precio) {
  this.nombre = nombre
  this.precio = precio
}

Producto.prototype.mostrar = function () {
  return `${this.nombre}: S/ ${this.precio}`
}

const polo = new Producto('Polo', 35)
const gorra = new Producto('Gorra', 25)

console.log(polo.mostrar())                                   // 'Polo: S/ 35'
console.log(Object.getPrototypeOf(polo) === Producto.prototype) // true
console.log(polo.mostrar === gorra.mostrar)                   // true: el MISMO método compartido
```

Ojo con los nombres, que confunden a todo el mundo:

- **`Producto.prototype`** es el objeto que **se convertirá en prototipo** de las instancias. Es donde se guardan los métodos compartidos.
- **`Object.getPrototypeOf(polo)`** es el prototipo **de `polo`**. Y es justamente `Producto.prototype`.

## Qué hace new, paso a paso

Cuando escribes `new Producto('Polo', 35)`, JavaScript hace cuatro cosas:

1. Crea un objeto vacío `{}`.
2. Le pone como prototipo `Producto.prototype`.
3. Ejecuta `Producto` con `this` apuntando a ese objeto nuevo (así `this.nombre = nombre` guarda los datos en él).
4. Devuelve el objeto (salvo que la función devuelva otro objeto a mano).

Puedes imitarlo con una función propia para comprobarlo:

```js playground=crear-new
function Producto(nombre, precio) {
  this.nombre = nombre
  this.precio = precio
}
Producto.prototype.mostrar = function () {
  return `${this.nombre}: S/ ${this.precio}`
}

function miNew(Constructor, ...args) {
  const objeto = Object.create(Constructor.prototype) // pasos 1 y 2
  const resultado = Constructor.apply(objeto, args)   // paso 3
  return typeof resultado === 'object' && resultado !== null ? resultado : objeto // paso 4
}

const mochila = miNew(Producto, 'Mochila', 120)
console.log(mochila.mostrar())           // 'Mochila: S/ 120'
console.log(mochila instanceof Producto) // true
```

`Constructor.apply(objeto, args)` llama a la función usando `objeto` como `this` y `args` como argumentos. "Implementa tu propio `new`" es un ejercicio clásico de entrevista: ahora ya sabes resolverlo.

## class es azúcar sobre prototipos

Ahora escribe lo mismo con `class` y mira qué hay dentro:

```js playground=azucar
class Producto {
  constructor(nombre, precio) {
    this.nombre = nombre
    this.precio = precio
  }

  mostrar() {
    return `${this.nombre}: S/ ${this.precio}`
  }
}

const polo = new Producto('Polo', 35)

console.log(typeof Producto)                                  // 'function'
console.log(Object.hasOwn(Producto.prototype, 'mostrar'))     // true
console.log(Object.hasOwn(polo, 'mostrar'))                   // false
console.log(Object.getPrototypeOf(polo) === Producto.prototype) // true
```

Una clase **es una función**, y sus métodos van a **`Producto.prototype`**, igual que en la versión antigua. Por eso se dice que `class` es **azúcar sintáctico**: una forma más cómoda y legible de escribir lo mismo.

No es *solo* azúcar, eso sí. `class` añade algunas protecciones:

- Una clase **no se puede llamar sin `new`** (una función constructora sí, y causa errores raros).
- El código de una clase está siempre en **modo estricto**.
- Trae cosas que no existen con funciones: campos privados con `#`, `static`, `super`.

Moraleja: en código nuevo **usa `class`**. Pero entiende que por debajo hay prototipos.

## Y extends, ¿qué hace?

`extends` **encadena prototipos**. El prototipo de la clase hija apunta al de la clase padre:

```js playground=extends
class Producto {
  mostrar() {
    return `Producto: ${this.nombre}`
  }
}

class ProductoDigital extends Producto {
  descargar() {
    return `Descargando ${this.nombre}...`
  }
}

const curso = new ProductoDigital()
curso.nombre = 'Curso de CSS'

console.log(curso.descargar()) // está en ProductoDigital.prototype
console.log(curso.mostrar())   // sube un nivel: Producto.prototype

console.log(Object.getPrototypeOf(ProductoDigital.prototype) === Producto.prototype) // true
```

La cadena de `curso` es:

```text
curso → ProductoDigital.prototype → Producto.prototype → Object.prototype → null
         (descargar)                 (mostrar)            (toString…)
```

Herencia en JavaScript **es** esto: una cadena de objetos donde se buscan las propiedades.

## Cómo funciona instanceof

`objeto instanceof Clase` no mira "de qué clase se creó" el objeto. Lo que hace es **recorrer la cadena de prototipos** de `objeto` buscando `Clase.prototype`:

```js playground=instanceof
class Producto {}
class ProductoDigital extends Producto {}

const curso = new ProductoDigital()

console.log(curso instanceof ProductoDigital) // true
console.log(curso instanceof Producto)        // true: Producto.prototype está en la cadena
console.log(curso instanceof Object)          // true: casi todo lo está

const huerfano = Object.create(null)          // objeto SIN prototipo
console.log(huerfano instanceof Object)       // false
console.log(typeof huerfano.toString)         // 'undefined': no hereda nada
```

`Object.create(null)` crea un objeto **sin prototipo**: ni siquiera tiene `toString`. A veces se usa como diccionario "limpio", sin propiedades heredadas.

## Errores comunes

- **Modificar los prototipos nativos.** Hacer `Array.prototype.ultimo = function () {...}` funciona, pero afecta a **todos** los arrays de la página, incluidos los de librerías, y puede chocar con métodos que JavaScript añada en el futuro. Esto ya pasó de verdad: por culpa de una librería que hacía algo así, un método nuevo de los arrays tuvo que llamarse `includes` en vez de `contains`. No lo hagas: escribe una función normal.
- **Usar `__proto__`.** Verás código antiguo con `objeto.__proto__`. Está desaconsejado: usa `Object.getPrototypeOf` y `Object.create`.
- **Confundir `Producto.prototype` con el prototipo de `Producto`.** El primero es el prototipo **de las instancias**. El prototipo de la función `Producto` es otra cosa (`Function.prototype`).
- **Poner datos (no métodos) en el prototipo.** Si pones un array en el prototipo, **todas las instancias comparten el mismo array**, y si una le hace `push`, cambia para todas. Los datos van en el `constructor` (con `this.`), los métodos en el prototipo.

## Para profundizar

- [Herencia y la cadena de prototipos en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Inheritance_and_the_prototype_chain)
- [Object.create en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Object/create)

En resumen: cada objeto tiene un **prototipo**, y si no encuentra una propiedad, la busca **subiendo por la cadena de prototipos**. **`new`** crea un objeto cuyo prototipo es `Constructor.prototype`, **`class`** es una forma moderna de escribir eso mismo, **`extends`** encadena prototipos e **`instanceof`** recorre esa cadena. En el siguiente artículo usaremos todo esto para escribir herencia de nivel profesional.
