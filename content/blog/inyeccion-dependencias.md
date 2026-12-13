---
title: 'Inyección de dependencias explicada sin frameworks (con JavaScript)'
description: 'Dependency Injection suena a algo de Java empresarial, pero es una idea sencillísima: pasar las cosas que una función necesita en lugar de crearlas dentro. Por qué hace el código más fácil de probar y de cambiar, con ejemplos en JavaScript y Express.'
date: 2026-12-12
series: ingenieria
tags: [Ingeniería de software, JavaScript, Testing]
draft: false
---

**Inyección de dependencias** (*Dependency Injection*, DI) es uno de esos términos que suenan complicadísimos y esconden una idea muy simple:

> En lugar de que una función **cree o busque** lo que necesita, **se lo pasas desde fuera**.

Eso es todo. Vamos a ver por qué algo tan simple cambia tanto lo fácil que es probar y modificar el código.

## El problema: dependencias "escondidas"

Una **dependencia** es cualquier cosa que tu código necesita para funcionar: una base de datos, una API, el reloj del sistema, un servicio de correo...

```js
import { db } from './db.js'
import { enviarEmail } from './email.js'

export async function registrarUsuario(datos) {
  const existe = await db.usuarios.buscarPorEmail(datos.email)
  if (existe) throw new Error('El email ya está registrado')

  const usuario = await db.usuarios.crear({ ...datos, creadoEn: new Date() })
  await enviarEmail(usuario.email, '¡Bienvenido!')
  return usuario
}
```

Funciona. Pero intenta escribirle un test:

- Necesitas una **base de datos real** funcionando.
- Cada test **enviaría un correo de verdad**.
- `new Date()` cambia en cada ejecución, así que no puedes comprobar la fecha.

La función está **atada** a sus dependencias: las importa y las usa directamente.

## La solución: pásalas como parámetro

```js
export function crearServicioUsuarios({ repositorio, email, reloj }) {
  return {
    async registrar(datos) {
      const existe = await repositorio.buscarPorEmail(datos.email)
      if (existe) throw new Error('El email ya está registrado')

      const usuario = await repositorio.crear({ ...datos, creadoEn: reloj.ahora() })
      await email.enviar(usuario.email, '¡Bienvenido!')
      return usuario
    }
  }
}
```

La lógica es **exactamente la misma**. La diferencia es que ahora **recibe** sus dependencias. A eso se le llama **inyectarlas**.

## Por qué vale la pena

### 1. Los tests se vuelven fáciles

Puedes pasarle versiones **falsas** de las dependencias, sin base de datos ni correos de verdad:

```js playground=di-test
function crearServicioUsuarios({ repositorio, email, reloj }) {
  return {
    async registrar(datos) {
      const existe = await repositorio.buscarPorEmail(datos.email)
      if (existe) throw new Error('El email ya está registrado')
      const usuario = await repositorio.crear({ ...datos, creadoEn: reloj.ahora() })
      await email.enviar(usuario.email, '¡Bienvenido!')
      return usuario
    }
  }
}

// Dependencias falsas, en memoria
const usuarios = []
const repositorioFalso = {
  buscarPorEmail: async (correo) => usuarios.find(u => u.email === correo),
  crear: async (datos) => { usuarios.push(datos); return datos }
}
const correosEnviados = []
const emailFalso = { enviar: async (para, asunto) => correosEnviados.push({ para, asunto }) }
const relojFijo = { ahora: () => '2026-01-01T10:00:00Z' }

const servicio = crearServicioUsuarios({ repositorio: repositorioFalso, email: emailFalso, reloj: relojFijo })

async function probar() {
  const ana = await servicio.registrar({ nombre: 'Ana', email: 'ana@ejemplo.com' })
  console.log(ana.creadoEn === '2026-01-01T10:00:00Z') // true: fecha controlada
  console.log(correosEnviados.length === 1)            // true: se "envió" un correo

  try {
    await servicio.registrar({ nombre: 'Otra Ana', email: 'ana@ejemplo.com' })
  } catch (error) {
    console.log(error.message) // El email ya está registrado
  }
}

probar()
```

Los tests son **rápidos**, **no dependen de nada externo** y comprueban exactamente lo que quieres.

### 2. Cambiar una pieza no obliga a tocar la lógica

¿Pasas de SQLite a PostgreSQL? ¿De un proveedor de correo a otro? Creas un repositorio o un servicio de correo nuevo **con los mismos métodos** y se lo pasas al servicio. La lógica de registro no se entera.

### 3. Las dependencias quedan a la vista

Mirando `crearServicioUsuarios({ repositorio, email, reloj })` sabes **de qué depende** sin leer el código entero.

## Dónde se "conecta" todo

Alguien tiene que crear las dependencias reales y pasarlas. Ese sitio se llama a veces **composition root** (raíz de composición): normalmente, el archivo que arranca la aplicación.

```js
// server.js: aquí se crean las piezas reales y se conectan
import express from 'express'
import { crearRepositorioUsuariosSQL } from './repositorios/usuarios.js'
import { crearServicioEmail } from './servicios/email.js'
import { crearServicioUsuarios } from './servicios/usuarios.js'
import { db } from './db.js'

const servicioUsuarios = crearServicioUsuarios({
  repositorio: crearRepositorioUsuariosSQL(db),
  email: crearServicioEmail({ apiKey: process.env.EMAIL_API_KEY }),
  reloj: { ahora: () => new Date().toISOString() }
})

const app = express()
app.use(express.json())

app.post('/usuarios', async (req, res) => {
  try {
    const usuario = await servicioUsuarios.registrar(req.body)
    res.status(201).json(usuario)
  } catch (error) {
    res.status(409).json({ error: error.message })
  }
})

app.listen(3000)
```

El resto del código **no importa** ni la base de datos ni el proveedor de correo: los recibe.

## Formas de inyectar

| Forma | Ejemplo | Cuándo |
| --- | --- | --- |
| **Parámetro de una función** | `calcularEnvio(pedido, tarifas)` | Lo más simple; para funciones sueltas |
| **Función que crea un objeto** (*factory*) | `crearServicioUsuarios({ repositorio })` | Servicios con varios métodos |
| **Constructor de una clase** | `new ServicioUsuarios(repositorio, email)` | Si trabajas con clases |
| **Props o Context en React** | `<Lista servicio={api} />` | Componentes |

## ¿Y los "contenedores de DI"?

En frameworks como **NestJS**, **Angular** o **Spring** (Java) existe un **contenedor de inyección de dependencias**: tú declaras qué necesita cada clase y el framework crea y conecta las piezas automáticamente.

Es útil en aplicaciones grandes, pero **no es necesario para aplicar la idea**. En la mayoría de proyectos de JavaScript, pasar las dependencias a mano, como en este post, es suficiente y mucho más fácil de entender.

## Relación con SOLID

La inyección de dependencias es la forma práctica de aplicar la **D de SOLID** (inversión de dependencias): la lógica importante no depende de los detalles (qué base de datos, qué proveedor de correo), sino de "algo que cumple estos métodos".

## Errores comunes

- **Inyectarlo todo**: no hace falta inyectar `Math.max` ni una función de formatear texto. Inyecta lo que **habla con el exterior** (red, base de datos, disco, reloj, servicios de terceros) o lo que quieres **poder cambiar**.
- **Pasar 12 dependencias** a una función: suele ser señal de que hace demasiadas cosas.
- **Importar dependencias "por si acaso"** dentro del módulo, además de inyectarlas.
- **Montar un contenedor de DI** en un proyecto pequeño.

## Para profundizar

- En esta serie: **SOLID explicado con ejemplos en JavaScript** y **Clean Architecture**.
- En este blog: **Vitest: mocks, espías y cómo probar código que depende de otros** y **TDD avanzado: construye una API con Express, Vitest y Supertest**.

En resumen: **inyectar dependencias** es **pasar** a una función lo que necesita (base de datos, APIs, correo, reloj) en lugar de crearlo o importarlo dentro. Con eso, el código es **mucho más fácil de probar** (puedes usar versiones falsas) y **de cambiar** (cambias una pieza sin tocar la lógica). No necesitas ningún framework para hacerlo.
