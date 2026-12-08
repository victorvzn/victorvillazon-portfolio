---
title: 'POO avanzada en JavaScript: static, getters y setters, polimorfismo y composición'
description: 'Lleva tus clases al siguiente nivel: métodos estáticos, setters que validan, métodos privados, polimorfismo, errores personalizados que heredan de Error y cuándo preferir composición a herencia.'
date: 2026-12-07
series: javascript
tags: [JavaScript, POO, ES6]
draft: false
---

Ya sabes crear clases con `constructor`, heredar con `extends` y proteger datos con `#`. También sabes que, por debajo, todo eso son **prototipos**. Con esa base, este artículo reúne las herramientas que vas a ver en código profesional:

- Métodos y propiedades **estáticos**.
- **Getters y setters** que validan los datos.
- **Métodos privados**.
- **Polimorfismo**: el mismo método, distinto comportamiento.
- **Errores propios** que heredan de `Error`.
- **Composición**, la alternativa a la herencia que muchas veces es mejor opción.

## static: cosas de la clase, no de cada instancia

Un método **`static`** pertenece a la **clase**, no a las instancias. Se llama con `Clase.metodo()`, no con `instancia.metodo()`. Se usa para utilidades relacionadas con la clase, y sobre todo para **crear instancias de formas distintas** (lo que se llama *métodos fábrica*):

```js playground=static
class Producto {
  static #creados = 0          // propiedad estática y privada
  static MONEDA = 'S/'         // propiedad estática pública

  constructor(nombre, precio) {
    this.nombre = nombre
    this.precio = precio
    Producto.#creados++
  }

  static desdeJSON(texto) {    // método fábrica
    const { nombre, precio } = JSON.parse(texto)
    return new Producto(nombre, precio)
  }

  static get totalCreados() {
    return Producto.#creados
  }

  mostrar() {
    return `${this.nombre}: ${Producto.MONEDA} ${this.precio}`
  }
}

const polo = new Producto('Polo', 35)
const gorra = Producto.desdeJSON('{"nombre":"Gorra","precio":25}')

console.log(gorra.mostrar())         // 'Gorra: S/ 25'
console.log(Producto.totalCreados)   // 2
console.log(typeof polo.desdeJSON)   // 'undefined': las instancias no lo tienen
```

Ya usas métodos estáticos sin saberlo: `Array.from()`, `Object.keys()`, `Number.isInteger()` y `Promise.all()` son estáticos.

Recordando el artículo de prototipos: los métodos normales van a `Producto.prototype` (los comparten las instancias), pero los estáticos se guardan en la **propia función** `Producto`.

## Getters y setters que validan

Un **getter** (`get`) se lee como una propiedad pero ejecuta una función. Un **setter** (`set`) se ejecuta al **asignar** un valor. Juntos, con un campo privado, te permiten **validar** cada cambio:

```js playground=get-set
class Producto {
  #precio

  constructor(nombre, precio) {
    this.nombre = nombre
    this.precio = precio // pasa por el setter, así que también se valida
  }

  get precio() {
    return this.#precio
  }

  set precio(valor) {
    if (typeof valor !== 'number' || valor < 0) {
      throw new Error(`Precio inválido: ${valor}`)
    }
    this.#precio = valor
  }

  get precioConIGV() {             // propiedad calculada, solo lectura
    return Math.round(this.#precio * 1.18 * 100) / 100
  }
}

const polo = new Producto('Polo', 35)
polo.precio = 40                   // usa el setter
console.log(polo.precio)           // 40
console.log(polo.precioConIGV)     // 47.2

try {
  polo.precio = -10
} catch (error) {
  console.log(error.message)       // 'Precio inválido: -10'
}

try {
  new Producto('Gorra', 'gratis')
} catch (error) {
  console.log(error.message)       // 'Precio inválido: gratis'
}
```

Desde fuera se usa como una propiedad normal (`polo.precio = 40`), pero **nadie puede guardar un precio inválido**: ni al crear el producto ni después. Esto se llama **encapsulación**: el objeto protege sus propios datos.

Fíjate en el truco del constructor: `this.precio = precio` (sin `#`) pasa por el setter, así la validación se escribe **una sola vez**.

## Métodos privados

Igual que los campos, los **métodos** también pueden ser privados con `#`. Sirven para dividir la lógica interna en pasos sin exponerlos a quien usa la clase:

```js playground=metodos-privados
class Carrito {
  #items = []

  agregar(nombre, precio, cantidad = 1) {
    this.#items.push({ nombre, precio, cantidad })
    return this // permite encadenar llamadas
  }

  #subtotal() {
    return this.#items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  }

  #descuento(subtotal) {
    return subtotal >= 200 ? subtotal * 0.1 : 0
  }

  total() {
    const subtotal = this.#subtotal()
    return subtotal - this.#descuento(subtotal)
  }
}

const carrito = new Carrito()
carrito.agregar('Zapatillas', 180).agregar('Medias', 10, 3)

console.log(carrito.total())          // 189  (210 - 10% de descuento)
console.log(typeof carrito.subtotal)  // 'undefined': #subtotal no se ve desde fuera
```

`return this` al final de `agregar` es un patrón muy común: devuelve la propia instancia para que puedas **encadenar** llamadas, como haces con `.map().filter()`.

¿Cómo saber si un objeto tiene un campo privado concreto? Con **`#campo in objeto`**, que se usa dentro de la clase:

```js playground=in-privado
class Carrito {
  #items = []

  static esCarrito(objeto) {
    return #items in objeto
  }
}

console.log(Carrito.esCarrito(new Carrito())) // true
console.log(Carrito.esCarrito({ items: [] })) // false: parecido, pero no es un Carrito
```

## Polimorfismo: el mismo mensaje, distinta respuesta

**Polimorfismo** suena complicado, pero la idea es sencilla: varias clases tienen **un método con el mismo nombre**, y cada una lo implementa a su manera. El código que los usa no necesita saber de qué tipo es cada objeto:

```js playground=polimorfismo
class Envio {
  constructor(peso) {
    this.peso = peso
  }

  costo() {
    throw new Error('Cada tipo de envío debe implementar costo()')
  }

  resumen() {
    return `${this.constructor.name}: S/ ${this.costo().toFixed(2)}`
  }
}

class EnvioNormal extends Envio {
  costo() {
    return 8 + this.peso * 2
  }
}

class EnvioExpress extends Envio {
  costo() {
    return 15 + this.peso * 3.5
  }
}

class RecojoEnTienda extends Envio {
  costo() {
    return 0
  }
}

const envios = [new EnvioNormal(2), new EnvioExpress(2), new RecojoEnTienda(2)]

for (const envio of envios) {
  console.log(envio.resumen())
}
// 'EnvioNormal: S/ 12.00'
// 'EnvioExpress: S/ 22.00'
// 'RecojoEnTienda: S/ 0.00'
```

- El bucle llama a `resumen()` y **no tiene ni un `if`** para distinguir el tipo de envío. Cada objeto sabe calcular su costo.
- Para añadir un envío nuevo, creas otra clase. **No tocas** el código que ya funciona.
- `Envio` hace de **clase base**: define qué métodos deben existir y lanza un error si una clase hija olvida implementar `costo()`. JavaScript no tiene clases abstractas como Java, así que este patrón las imita.
- **`this.constructor.name`** da el nombre de la clase real del objeto. `this.constructor` es la clase (gracias a la cadena de prototipos, `Envio.prototype.constructor` apunta a `Envio`, y lo mismo con cada hija).

Si quieres impedir que alguien haga `new Envio()` directamente, usa **`new.target`**, que dentro del constructor es la clase con la que se llamó a `new`:

```js playground=new-target
class Envio {
  constructor() {
    if (new.target === Envio) {
      throw new Error('Envio es una clase base: usa EnvioNormal, EnvioExpress...')
    }
  }
}

class EnvioNormal extends Envio {}

console.log(new EnvioNormal() instanceof Envio) // true

try {
  new Envio()
} catch (error) {
  console.log(error.message)
}
```

## Errores personalizados: heredar de Error

Uno de los usos más prácticos de `extends` en el día a día es crear **tus propios tipos de error**. Así puedes distinguir un error de validación de un fallo de red y reaccionar distinto a cada uno:

```js playground=errores
class ValidacionError extends Error {
  constructor(campo, mensaje) {
    super(mensaje)
    this.name = 'ValidacionError'
    this.campo = campo
  }
}

class StockError extends Error {
  constructor(producto, disponible) {
    super(`Solo quedan ${disponible} unidades de ${producto}`)
    this.name = 'StockError'
    this.disponible = disponible
  }
}

function comprar(cantidad, stock) {
  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    throw new ValidacionError('cantidad', 'La cantidad debe ser un entero positivo')
  }
  if (cantidad > stock) {
    throw new StockError('Polo', stock)
  }
  return 'Compra realizada'
}

for (const cantidad of [2, 0, 9]) {
  try {
    console.log(comprar(cantidad, 5))
  } catch (error) {
    if (error instanceof ValidacionError) {
      console.log(`Revisa el campo "${error.campo}": ${error.message}`)
    } else if (error instanceof StockError) {
      console.log(`${error.message}. ¿Quieres comprar ${error.disponible}?`)
    } else {
      throw error // un error que no esperabas: no lo escondas
    }
  }
}
```

- **`super(mensaje)`** pasa el mensaje a `Error`, que se encarga de guardarlo y de crear el *stack trace* (la lista de funciones que llevaron al error).
- **`this.name`** cambia el nombre que aparece en la consola (`ValidacionError: ...` en vez de `Error: ...`).
- Puedes añadir **datos extra** (`campo`, `disponible`) para que quien atrape el error tenga toda la información.
- En el `catch`, **`instanceof`** distingue los tipos. Y si llega un error que no reconoces, **vuelve a lanzarlo** con `throw error`: tragarse errores desconocidos esconde bugs.

## El problema de la herencia

La herencia tiene un límite claro: **una clase solo puede tener un padre**. Imagina un juego:

- `Pato` vuela, nada y camina.
- `Pez` solo nada.
- `Avion` vuela, pero no es un animal.

Si intentas modelarlo con herencia (`Animal` → `AnimalQueVuela` → `AnimalQueVuelaYNada`...), acabas con una jerarquía rígida, y `Avion` no encaja en ningún sitio. Cuando cada clase hija necesita una **mezcla distinta** de capacidades, la herencia se queda corta.

## Composición: construir con piezas

La alternativa es la **composición**: en vez de preguntar "¿qué **es** este objeto?" (herencia), preguntas "¿qué **sabe hacer**?". Defines cada capacidad por separado y **combinas** las que necesita cada objeto:

```js playground=composicion
const puedeVolar = (estado) => ({
  volar: () => `${estado.nombre} vuela a ${estado.altura} metros`
})

const puedeNadar = (estado) => ({
  nadar: () => `${estado.nombre} nada`
})

const puedeCaminar = (estado) => ({
  caminar: () => `${estado.nombre} camina`
})

function crearPato(nombre) {
  const estado = { nombre, altura: 50 }
  return { ...puedeVolar(estado), ...puedeNadar(estado), ...puedeCaminar(estado) }
}

function crearPez(nombre) {
  const estado = { nombre }
  return { ...puedeNadar(estado) }
}

function crearAvion(modelo) {
  const estado = { nombre: modelo, altura: 10000 }
  return { ...puedeVolar(estado) }
}

const pato = crearPato('Pato')
const pez = crearPez('Pez payaso')
const avion = crearAvion('Avión A320')

console.log(pato.volar())  // 'Pato vuela a 50 metros'
console.log(pato.nadar())  // 'Pato nada'
console.log(pez.nadar())    // 'Pez payaso nada'
console.log(avion.volar())   // 'Avión A320 vuela a 10000 metros'
console.log(pez.volar)      // undefined: un pez no vuela
```

Cada capacidad es una función que recibe el estado y devuelve un objeto con métodos. Con el **spread** (`...`) los juntas en un solo objeto. Añadir un `Hidroavion` que vuela y nada es tan fácil como combinar dos piezas, sin tocar ninguna jerarquía.

La composición también funciona **con clases**: un objeto puede **tener** otros objetos dentro en lugar de **heredar** de ellos:

```js playground=composicion-clases
class CalculadoraEnvio {
  costo(peso) {
    return 8 + peso * 2
  }
}

class Pedido {
  constructor(items, calculadoraEnvio) {
    this.items = items
    this.envio = calculadoraEnvio // Pedido TIENE una calculadora, no ES una
  }

  total() {
    const productos = this.items.reduce((suma, item) => suma + item.precio, 0)
    const peso = this.items.reduce((suma, item) => suma + item.peso, 0)
    return productos + this.envio.costo(peso)
  }
}

const pedido = new Pedido(
  [{ precio: 35, peso: 0.3 }, { precio: 120, peso: 1.2 }],
  new CalculadoraEnvio()
)

console.log(pedido.total()) // 166
```

Si mañana el envío cambia, pasas **otra calculadora** al crear el pedido, sin tocar `Pedido`. Combinado con el polimorfismo de antes, cualquier objeto con un método `costo(peso)` sirve.

## ¿Herencia o composición?

Una regla práctica:

- **Herencia** cuando la relación es claramente **"es un"** y la jerarquía es corta: `ValidacionError` **es un** `Error`, `EnvioExpress` **es un** `Envio`. Uno o dos niveles.
- **Composición** cuando la relación es **"tiene un"** o **"sabe hacer"**: un `Pedido` **tiene** una calculadora de envío, un pato **sabe** volar y nadar.
- Si dudas, empieza por **composición**. Hay un consejo muy citado en el diseño de software: *"favorece la composición sobre la herencia"*.

Es lo mismo que hace React: los componentes no heredan unos de otros, se **componen** metiendo unos dentro de otros.

## Errores comunes

- **Llamar a un método estático desde una instancia.** `polo.desdeJSON()` no existe: es `Producto.desdeJSON()`.
- **Un setter que se llama a sí mismo.** Dentro de `set precio(valor)`, escribir `this.precio = valor` vuelve a llamar al setter, infinitamente (`Maximum call stack size exceeded`). Guarda el valor en un campo con otro nombre, como `#precio`.
- **Olvidar `super(mensaje)` en un error propio.** Sin él, el error no tiene mensaje, y además no puedes usar `this` antes de `super()`.
- **Jerarquías profundas.** Si tienes `A → B → C → D`, cualquier cambio en `A` puede romper `D`. Aplana la jerarquía o pasa a composición.
- **Usar `instanceof` para decidir qué hacer en todas partes.** Si tu código está lleno de `if (x instanceof A) ... else if (x instanceof B)`, probablemente te falta polimorfismo: mueve esa lógica a un método de cada clase. (En el `catch` de los errores sí está bien: es justo para lo que sirve.)

## Para profundizar

- [static en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Classes/static)
- [Propiedades privadas en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Classes/Private_properties)
- [Tipos de error personalizados en MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Error#tipos_de_error_personalizados)

En resumen: **`static`** es para lo que pertenece a la clase, los **getters y setters** validan los datos, los métodos **`#privados`** esconden la lógica interna, el **polimorfismo** evita cadenas de `if` por tipo, heredar de **`Error`** te da errores con nombre y datos propios, y la **composición** combina capacidades cuando la herencia se queda corta. Hereda poco y compón mucho.
