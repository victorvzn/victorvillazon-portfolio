---
title: 'SOLID explicado con ejemplos en JavaScript'
description: 'Los cinco principios SOLID (responsabilidad única, abierto/cerrado, Liskov, segregación de interfaces e inversión de dependencias) con ejemplos de código real en JavaScript, sin jerga innecesaria, y cuándo no obsesionarse con ellos.'
date: 2026-12-12
series: ingenieria
tags: [Ingeniería de software, JavaScript, Buenas prácticas]
draft: false
---

**SOLID** son cinco principios de diseño que ayudan a escribir código **fácil de cambiar**. Los popularizó Robert C. Martin pensando en programación orientada a objetos, pero las ideas sirven igual para funciones, módulos y componentes.

Es una pregunta típica de entrevista. Y más importante: entenderlos te ayuda a reconocer por qué cierto código es tan difícil de tocar.

> Para seguir este post conviene conocer las **clases en JavaScript** y las **funciones de orden superior**. Tienes un post de cada una en la serie JavaScript.

## S: Single Responsibility (responsabilidad única)

> Un módulo debería tener **un solo motivo para cambiar**.

```js
// ❌ Esta función hace tres cosas: calcula, formatea y guarda
function procesarPedido(pedido) {
  const total = pedido.items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  const texto = `Pedido ${pedido.id}: S/ ${total.toFixed(2)}`
  localStorage.setItem(`pedido-${pedido.id}`, JSON.stringify({ ...pedido, total }))
  return texto
}
```

Si cambia **cómo se calcula** el total (descuentos), **cómo se muestra** (otra moneda) o **dónde se guarda** (una API en vez de localStorage), hay que tocar la misma función. Tres motivos para cambiar.

```js playground=srp
// ✅ Cada función tiene una responsabilidad
const calcularTotal = (items) =>
  items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)

const formatearPedido = (id, total) => `Pedido ${id}: S/ ${total.toFixed(2)}`

const guardarPedido = (pedido, almacen) => almacen.set(`pedido-${pedido.id}`, pedido)

// Uso
const pedido = { id: 7, items: [{ precio: 20, cantidad: 2 }, { precio: 5.5, cantidad: 1 }] }
const total = calcularTotal(pedido.items)
const almacen = new Map()
guardarPedido({ ...pedido, total }, almacen)

console.log(formatearPedido(pedido.id, total))
console.log(almacen.get('pedido-7').total)
```

Ahora cada pieza se puede **probar** y **cambiar** por separado.

## O: Open/Closed (abierto/cerrado)

> El código debería estar **abierto a extensión** y **cerrado a modificación**: añadir comportamiento nuevo sin editar lo que ya funciona.

```js
// ❌ Cada método de envío nuevo obliga a modificar esta función
function costoEnvio(tipo, peso) {
  if (tipo === 'normal') return 10
  if (tipo === 'express') return 20 + peso * 2
  if (tipo === 'recojo') return 0
  // ...y otro if por cada tipo nuevo
}
```

```js playground=ocp
// ✅ Los tipos de envío se registran; la función no cambia
const metodosEnvio = {
  normal: () => 10,
  express: (peso) => 20 + peso * 2,
  recojo: () => 0
}

function costoEnvio(tipo, peso) {
  const calcular = metodosEnvio[tipo]
  if (!calcular) throw new Error(`Método de envío desconocido: ${tipo}`)
  return calcular(peso)
}

// Añadir un método nuevo no toca costoEnvio
metodosEnvio.moto = (peso) => 12 + peso

console.log(costoEnvio('express', 3)) // 26
console.log(costoEnvio('moto', 3))    // 15
```

## L: Liskov Substitution (sustitución de Liskov)

> Si `B` es un tipo de `A`, debería poder usarse **en cualquier lugar** donde se usa `A` sin que nada se rompa.

El ejemplo clásico: si una subclase **cambia lo que se espera** de la clase padre, rompe a quien la usa.

```js
// ❌ ProductoDigital "es un" Producto, pero rompe lo que se espera de él
class Producto {
  constructor(nombre, peso) {
    this.nombre = nombre
    this.peso = peso
  }
  calcularEnvio() {
    return this.peso * 2
  }
}

class ProductoDigital extends Producto {
  calcularEnvio() {
    throw new Error('Los productos digitales no se envían')
  }
}

// Este código funcionaba con cualquier Producto... hasta que llegó uno digital
const carrito = [new Producto('Libro', 1), new ProductoDigital('Ebook', 0)]
const envioTotal = carrito.reduce((suma, p) => suma + p.calcularEnvio(), 0) // 💥
```

```js
// ✅ El hijo cumple el mismo "contrato" que el padre
class ProductoDigital extends Producto {
  calcularEnvio() {
    return 0 // no tiene envío, pero responde como se espera
  }
}
```

La idea práctica: **una subclase no debería sorprender**. Si tienes que comprobar `if (producto instanceof ProductoDigital)` en todas partes, probablemente la herencia no era el modelo correcto.

## I: Interface Segregation (segregación de interfaces)

> No obligues a nadie a depender de cosas que **no usa**.

JavaScript no tiene `interface` como TypeScript o Java, pero la idea se aplica igual a **objetos y props**:

```jsx
// ❌ El avatar recibe el usuario entero, pero solo usa dos campos
function Avatar({ usuario }) {
  return <img src={usuario.foto} alt={usuario.nombre} />
}
<Avatar usuario={usuarioCompletoConDireccionPagosYPedidos} />

// ✅ Recibe solo lo que necesita: más fácil de reutilizar y de probar
function Avatar({ foto, nombre }) {
  return <img src={foto} alt={nombre} />
}
<Avatar foto={usuario.foto} nombre={usuario.nombre} />
```

Ahora puedes usar `Avatar` para un usuario, un autor de un post o un contacto, sin inventarte un "usuario completo".

## D: Dependency Inversion (inversión de dependencias)

> El código importante (la lógica de negocio) no debería depender de los **detalles** (base de datos, APIs, localStorage). Ambos deberían depender de una **abstracción**.

```js
// ❌ La lógica está atada a fetch y a una URL concreta
async function obtenerProductosEnOferta() {
  const res = await fetch('https://api.tienda.com/productos')
  const productos = await res.json()
  return productos.filter(p => p.descuento > 0)
}
```

Para probar esta función necesitas internet y que la API funcione. Y si mañana los productos vienen de otro sitio, hay que cambiarla.

```js playground=dip
// ✅ La lógica recibe "algo que da productos"; no le importa de dónde salen
async function obtenerProductosEnOferta(repositorio) {
  const productos = await repositorio.obtenerTodos()
  return productos.filter(p => p.descuento > 0)
}

// En producción: un repositorio que usa la API
const repositorioApi = {
  obtenerTodos: async () => (await fetch('https://api.tienda.com/productos')).json()
}

// En los tests (o en una demo): un repositorio en memoria
const repositorioFalso = {
  obtenerTodos: async () => [
    { nombre: 'Zapatillas', descuento: 20 },
    { nombre: 'Polo', descuento: 0 }
  ]
}

obtenerProductosEnOferta(repositorioFalso).then(ofertas => console.log(ofertas))
```

Esto es la base de la **inyección de dependencias**, que tiene su propio post en esta serie.

## No te obsesiones

SOLID son **principios**, no leyes. Aplicarlos a todo puede llevarte a código con 15 archivos para algo que cabía en 30 líneas. Usa el sentido común:

- **Aplícalos cuando el código empiece a doler**: cuando cambiar algo obliga a tocar muchas partes, o cuando no puedes probar algo.
- **Lo simple primero.** Un `if` con tres casos no necesita un sistema de registro de estrategias. Si llega el décimo caso, entonces sí.
- **YAGNI** (*You Aren't Gonna Need It*): no diseñes para necesidades que todavía no existen.

## Resumen de una línea por principio

| Principio | En una frase |
| --- | --- |
| **S**ingle responsibility | Cada pieza, un solo motivo para cambiar |
| **O**pen/closed | Añade comportamiento sin editar lo que funciona |
| **L**iskov substitution | Un hijo debe poder usarse donde se usa el padre, sin sorpresas |
| **I**nterface segregation | No dependas de lo que no usas |
| **D**ependency inversion | La lógica depende de abstracciones, no de detalles |

## Errores comunes

- **Memorizar las definiciones** sin poder dar un ejemplo (en entrevistas se nota).
- **Sobrediseñar** código sencillo "para cumplir SOLID".
- **Usar herencia** donde bastaba con composición (lo vimos en **POO avanzada en JavaScript**).
- **Pensar que solo aplica a clases**: aplica a funciones, módulos y componentes.

## Para profundizar

- En esta serie: **Inyección de dependencias** y **Patrones de diseño: cuándo usarlos**.
- En este blog: **Código limpio para juniors** y **Funciones de orden superior en JavaScript**.

En resumen: **SOLID** son cinco principios para que el código sea **fácil de cambiar y de probar**: responsabilidad única, abierto a extensión, subtipos sin sorpresas, dependencias mínimas y lógica que no depende de los detalles. Aplícalos **cuando el código empiece a doler**, no por defecto.
