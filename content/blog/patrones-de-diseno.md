---
title: 'Patrones de diseño: cuándo usarlos (y los 6 que más vas a ver en JavaScript)'
description: 'Qué es un patrón de diseño, cuándo te ayuda y cuándo complica las cosas. Strategy, Observer, Factory, Adapter, Singleton y Decorator explicados con ejemplos que ya usas sin saberlo en JavaScript.'
date: 2026-12-13
series: ingenieria
tags: [Ingeniería de software, JavaScript]
draft: false
---

Un **patrón de diseño** es una **solución conocida a un problema que se repite** al diseñar software. No es código que copias, sino una idea con nombre: "aquí podemos usar un Observer".

Se hicieron famosos con el libro *Design Patterns* (1994), de cuatro autores conocidos como la **Gang of Four**, que describe 23 patrones. No necesitas aprenderte los 23. Necesitas reconocer los más comunes y, sobre todo, saber **cuándo no usarlos**.

## Para qué sirven

- **Vocabulario común**: decir "es un Adapter para la API de pagos" ahorra un párrafo de explicación.
- **Soluciones probadas**: alguien ya pensó en los problemas de ese enfoque.
- **Reconocer estructuras** en código ajeno y en librerías.

## Cuándo no usarlos

El error más común al aprender patrones es **buscar dónde meterlos**. Un patrón es útil cuando tienes **el problema que resuelve**. Si no lo tienes, solo añade complejidad.

> Regla práctica: escribe primero la solución simple. Si al crecer aparece un problema que un patrón resuelve, entonces aplícalo.

Además, muchos patrones se pensaron para lenguajes como Java o C++. En JavaScript, con funciones de primera clase y módulos, **varios se reducen a pocas líneas** o ya vienen integrados.

## 1. Strategy: cambiar el algoritmo sin `if` interminables

**Problema**: tienes varias formas de hacer lo mismo (calcular un envío, ordenar, validar) y eliges una según el caso.

```js playground=strategy
const estrategiasOrden = {
  precio: (a, b) => a.precio - b.precio,
  nombre: (a, b) => a.nombre.localeCompare(b.nombre),
  novedad: (a, b) => b.fecha.localeCompare(a.fecha)
}

const productos = [
  { nombre: 'Polo', precio: 40, fecha: '2026-03-01' },
  { nombre: 'Gorra', precio: 25, fecha: '2026-05-10' },
  { nombre: 'Casaca', precio: 120, fecha: '2026-06-15' }
]

const ordenar = (lista, criterio) => lista.toSorted(estrategiasOrden[criterio])

console.log(ordenar(productos, 'precio').map(p => p.nombre))
console.log(ordenar(productos, 'novedad').map(p => p.nombre))
```

Ya lo usas sin saberlo: la función que le pasas a `sort` **es** una estrategia.

## 2. Observer: avisar a quien le interese

**Problema**: cuando algo cambia, varias partes del código tienen que enterarse, sin que el emisor conozca a todos los interesados.

```js playground=observer
function crearCarrito() {
  const items = []
  const suscriptores = []

  return {
    suscribir: (fn) => suscriptores.push(fn),
    agregar(item) {
      items.push(item)
      suscriptores.forEach(fn => fn(items))
    }
  }
}

const carrito = crearCarrito()
carrito.suscribir(items => console.log(`Contador del header: ${items.length}`))
carrito.suscribir(items => console.log(`Total: S/ ${items.reduce((s, i) => s + i.precio, 0)}`))

carrito.agregar({ nombre: 'Polo', precio: 40 })
carrito.agregar({ nombre: 'Gorra', precio: 25 })
```

Ya lo usas: `addEventListener` es un Observer. También los *stores* de Zustand o Pinia, y los `EventEmitter` de Node.js.

## 3. Factory: una función que crea objetos

**Problema**: crear un objeto requiere lógica (elegir el tipo, valores por defecto, validar) y no quieres repetirla por todas partes.

```js playground=factory
function crearNotificacion(tipo, mensaje) {
  const base = { mensaje, creadaEn: '2026-01-01' }
  const tipos = {
    exito: { ...base, icono: '✅', duracion: 3000 },
    error: { ...base, icono: '❌', duracion: 8000 },
    info: { ...base, icono: 'ℹ️', duracion: 5000 }
  }
  if (!tipos[tipo]) throw new Error(`Tipo de notificación desconocido: ${tipo}`)
  return tipos[tipo]
}

console.log(crearNotificacion('error', 'No se pudo guardar'))
```

Quien usa `crearNotificacion` no necesita saber qué duración tiene cada tipo.

## 4. Adapter: hacer que dos piezas encajen

**Problema**: una API externa devuelve los datos en un formato distinto del que usa tu aplicación.

```js playground=adapter
// Lo que devuelve la API del proveedor (no lo controlas)
const respuestaApi = {
  current: { temp_c: 22.4, condition: { text: 'Partly cloudy' } },
  location: { name: 'Lima' }
}

// Adapter: traduce al formato que usa tu app
function adaptarClima(datos) {
  return {
    ciudad: datos.location.name,
    temperatura: Math.round(datos.current.temp_c),
    descripcion: datos.current.condition.text
  }
}

console.log(adaptarClima(respuestaApi))
```

Si mañana cambias de proveedor del clima, **solo cambias el adapter**. Tus componentes siguen recibiendo `{ ciudad, temperatura, descripcion }`.

## 5. Singleton: una única instancia

**Problema**: necesitas **una sola** instancia de algo en toda la aplicación (la conexión a la base de datos, la configuración).

En JavaScript, **los módulos ya son singletons**: un módulo se evalúa una vez, y todos los que lo importan reciben lo mismo.

```js
// db.js
import { createClient } from '@libsql/client'

export const db = createClient({ url: process.env.DATABASE_URL })
// Todo el que haga import { db } from './db.js' recibe la misma conexión
```

> Úsalo con cuidado: un singleton es, en la práctica, una variable global. Hace más difícil probar el código. Para la lógica de negocio, mejor **inyectar** la dependencia (lo vimos en **Inyección de dependencias**).

## 6. Decorator: añadir comportamiento sin tocar el original

**Problema**: quieres añadir algo (logs, caché, medir tiempos, reintentos) a una función sin modificarla.

```js playground=decorator
function conCache(fn) {
  const cache = new Map()
  return (arg) => {
    if (cache.has(arg)) return cache.get(arg)
    const resultado = fn(arg)
    cache.set(arg, resultado)
    return resultado
  }
}

let llamadas = 0
const precioConImpuestos = (precio) => {
  llamadas++
  return Math.round(precio * 1.18 * 100) / 100
}

const precioRapido = conCache(precioConImpuestos)
precioRapido(100)
precioRapido(100)
precioRapido(100)
console.log(precioRapido(100), `llamadas reales: ${llamadas}`) // 118 llamadas reales: 1
```

Es la idea detrás de `memo` en React, los middlewares de Express y los decoradores de Python.

## Resumen

| Patrón | Problema que resuelve | Dónde ya lo usas |
| --- | --- | --- |
| **Strategy** | Elegir entre varios algoritmos | La función de `sort` |
| **Observer** | Avisar de cambios a varios interesados | `addEventListener`, stores |
| **Factory** | Centralizar cómo se crean objetos | Funciones `crearX()` |
| **Adapter** | Traducir entre formatos incompatibles | Normalizar respuestas de APIs |
| **Singleton** | Una única instancia compartida | Los módulos de JavaScript |
| **Decorator** | Añadir comportamiento sin modificar | `memo`, middlewares |

## Errores comunes

- **Buscar dónde meter un patrón** en vez de partir del problema.
- **Copiar implementaciones de Java** en JavaScript, con clases y jerarquías donde bastaba una función.
- **Abusar del Singleton** como variable global encubierta.
- **Nombrar todo como un patrón** (`UsuarioFactoryStrategyManager`) sin que lo sea.

## Para profundizar

- En esta serie: **SOLID explicado con ejemplos** e **Inyección de dependencias**.
- En este blog: **Prueba técnica: crea tu propio EventEmitter** (un Observer completo) y **Prueba técnica: implementa memoize** (un Decorator).
- [Refactoring.Guru: patrones de diseño (en español)](https://refactoring.guru/es/design-patterns)

En resumen: un **patrón de diseño** es una **solución con nombre** a un problema que se repite. En JavaScript ya usas muchos sin saberlo: **Strategy** en `sort`, **Observer** en `addEventListener`, **Singleton** en los módulos, **Decorator** en los middlewares. Úsalos cuando aparece **el problema** que resuelven, nunca para "aplicar patrones".
