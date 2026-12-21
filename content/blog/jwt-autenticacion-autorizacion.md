---
title: 'JWT explicado: autenticación vs autorización, y cómo usar tokens sin meter la pata'
description: 'Autenticación es saber quién eres; autorización, qué puedes hacer. Qué es un JWT, sus tres partes, cómo se firma y se verifica, un ejemplo con Express, dónde guardarlo en el frontend y los errores de seguridad más habituales.'
date: 2026-12-21
series: seguridad
tags: [Seguridad, Backend, JWT, Node.js]
draft: false
---

Dos palabras que suenan casi igual y se confunden muchísimo (también en entrevistas):

- **Autenticación** (*authentication*, **authN**): **¿quién eres?** Demostrar tu identidad: email y contraseña, un código por SMS, una passkey.
- **Autorización** (*authorization*, **authZ**): **¿qué puedes hacer?** Una vez sé quién eres, decidir si puedes ver este pedido o borrar este usuario.

Un ejemplo de la vida real: en el aeropuerto, enseñar tu **DNI** es autenticación (demuestras quién eres). Tu **tarjeta de embarque** es autorización (dice a qué vuelo y a qué asiento puedes acceder).

Los errores HTTP siguen la misma lógica:

| Código | Significa |
| --- | --- |
| **401 Unauthorized** | No sé quién eres (falta el token o no es válido). A pesar del nombre, es un problema de **autenticación** |
| **403 Forbidden** | Sé quién eres, pero **no tienes permiso** para esto |

## El problema: HTTP no recuerda nada

Cada petición HTTP es independiente. Después de hacer login, ¿cómo sabe el servidor que la siguiente petición es tuya? Hay dos enfoques clásicos:

- **Sesiones**: el servidor guarda la sesión (en memoria o en una base de datos) y te da una **cookie** con un id. En cada petición, busca ese id.
- **Tokens**: el servidor te da un **token firmado** que contiene quién eres. En cada petición lo envías, y el servidor **verifica la firma** sin necesidad de buscar nada.

El tipo de token más usado es el **JWT**.

## Qué es un JWT

Un **JWT** (*JSON Web Token*, se pronuncia "jot") es un texto con **tres partes** separadas por puntos:

```text
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0NSIsInJvbCI6ImFkbWluIn0.4Xv2...firma
└──── cabecera ────┘ └──────────── datos ──────────────┘ └ firma ┘
```

1. **Cabecera** (*header*): el algoritmo de firma, por ejemplo `{"alg":"HS256"}`.
2. **Datos** (*payload*): la información, llamada *claims*: `{"sub":"45","rol":"admin","exp":1765400000}`.
3. **Firma**: se calcula con la cabecera, los datos y una **clave secreta** que solo conoce el servidor.

Las dos primeras partes están en **Base64URL**, que es una forma de codificar, **no de cifrar**. Puedes comprobarlo tú:

```js playground=jwt-decode
const token = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0NSIsInJvbCI6ImFkbWluIiwiZXhwIjoxNzY1NDAwMDAwfQ.firma'

const [cabecera, datos] = token.split('.')

const decodificar = (parte) => JSON.parse(atob(parte.replace(/-/g, '+').replace(/_/g, '/')))

console.log(decodificar(cabecera))
console.log(decodificar(datos))
```

> **Cualquiera puede leer lo que hay dentro de un JWT.** Nunca pongas contraseñas ni datos sensibles en él.

### Entonces, ¿qué protege la firma?

La firma garantiza que **nadie ha modificado** el token. Si alguien cambia `"rol":"usuario"` por `"rol":"admin"`, la firma ya no coincide y el servidor lo rechaza. Para crear una firma válida hace falta la clave secreta, que solo tiene el servidor.

## Los claims más habituales

| Claim | Significado |
| --- | --- |
| `sub` | *Subject*: a quién pertenece (el id del usuario) |
| `exp` | *Expiration*: cuándo caduca (segundos desde 1970) |
| `iat` | *Issued at*: cuándo se creó |
| `iss` | *Issuer*: quién lo emitió |
| `aud` | *Audience*: para quién es |

Puedes añadir los tuyos, como `rol`.

## Un ejemplo con Express

Usaremos **jose**, una librería moderna para JWT:

```bash
npm install express jose
```

```js
import express from 'express'
import { SignJWT, jwtVerify } from 'jose'

const app = express()
app.use(express.json())

// La clave secreta sale de una variable de entorno, larga y aleatoria
const SECRETO = new TextEncoder().encode(process.env.JWT_SECRET)

// 1. Login: autenticación
app.post('/login', async (req, res) => {
  const usuario = await comprobarCredenciales(req.body.email, req.body.password)
  if (!usuario) return res.status(401).json({ error: 'Email o contraseña incorrectos' })

  const token = await new SignJWT({ rol: usuario.rol })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(usuario.id))
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(SECRETO)

  res.json({ token })
})

// 2. Middleware: ¿quién eres?
async function autenticar(req, res, next) {
  const [tipo, token] = req.headers.authorization?.split(' ') ?? []
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el token' })

  try {
    const { payload } = await jwtVerify(token, SECRETO, { algorithms: ['HS256'] })
    req.usuario = { id: payload.sub, rol: payload.rol }
    next()
  } catch {
    res.status(401).json({ error: 'Token no válido o caducado' })
  }
}

// 3. Middleware: ¿puedes hacer esto?
function autorizar(...rolesPermitidos) {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ error: 'No tienes permiso' })
    }
    next()
  }
}

app.get('/perfil', autenticar, (req, res) => {
  res.json({ id: req.usuario.id })
})

app.delete('/usuarios/:id', autenticar, autorizar('admin'), async (req, res) => {
  // solo llega aquí un admin autenticado
  res.status(204).end()
})

app.listen(3000)
```

Y desde el frontend, el token se envía en la cabecera `Authorization`:

```js
fetch('/perfil', {
  headers: { Authorization: `Bearer ${token}` }
})
```

## La autorización no termina en el rol

Comprobar el rol no basta. La pregunta más importante suele ser: **¿este recurso es tuyo?**

```js
app.get('/pedidos/:id', autenticar, async (req, res) => {
  const pedido = await db.pedidos.buscar(req.params.id)
  if (!pedido) return res.status(404).end()

  // Sin esta comprobación, cualquier usuario podría ver cualquier pedido cambiando el id
  if (pedido.usuarioId !== req.usuario.id && req.usuario.rol !== 'admin') {
    return res.status(403).json({ error: 'No tienes permiso' })
  }

  res.json(pedido)
})
```

Olvidar esto es una de las vulnerabilidades más comunes en APIs.

## ¿Dónde guardo el token en el frontend?

| Opción | Riesgo |
| --- | --- |
| **localStorage** | Cualquier JavaScript de la página puede leerlo: si hay una vulnerabilidad **XSS**, el atacante se lleva el token |
| **Cookie `HttpOnly; Secure; SameSite`** | JavaScript no puede leerla, así que un XSS no puede robarla. Hay que protegerse de **CSRF** (`SameSite` ayuda mucho) |
| **En memoria** (una variable) | Se pierde al recargar; se combina con un *refresh token* en cookie |

Para aplicaciones web, la recomendación habitual es **una cookie `HttpOnly`**. Lo explicamos con detalle en **Seguridad en el frontend: XSS, CSRF, tokens y buenas prácticas**.

## El gran problema de los JWT: no se pueden revocar

Un JWT es válido **hasta que caduca**, aunque el usuario cierre sesión o lo bloquees. El servidor no guarda nada, así que no puede "invalidarlo". Las soluciones habituales:

- **Tokens de acceso de vida corta** (5-15 minutos).
- **Refresh tokens** de vida más larga, guardados en el servidor, que sirven para pedir nuevos tokens de acceso y **sí se pueden revocar**.
- Una **lista de tokens revocados** (aunque entonces pierdes parte de la ventaja de no guardar estado).

Por eso, para muchas aplicaciones web tradicionales, **las sesiones con cookies siguen siendo una opción excelente y más simple**. Los JWT brillan cuando varios servicios distintos necesitan verificar la identidad sin consultar una base de datos común.

## Errores comunes

- **Confundir autenticación con autorización** (y el 401 con el 403).
- **Poner datos sensibles en el JWT** pensando que está cifrado.
- **Usar `jwt.decode` en vez de verificar**: decodificar solo lee, **no comprueba la firma**. Usa siempre la función de verificación.
- **No fijar los algoritmos permitidos** al verificar (es lo que hace `algorithms: ['HS256']`).
- **Secretos cortos o en el código**: usa una clave larga y aleatoria, en una variable de entorno.
- **Tokens sin caducidad** o que duran meses.
- **Comprobar solo que hay sesión** y olvidar comprobar que el recurso pertenece al usuario.

## Para profundizar

- En esta serie: **Cómo guardar contraseñas de forma segura**, **Seguridad en el frontend** y **Seguridad de webhooks: firmas HMAC**.
- [jwt.io](https://jwt.io) para inspeccionar tokens (no pegues tokens de producción en webs de terceros).

En resumen: **autenticación** es saber **quién eres** (401) y **autorización**, **qué puedes hacer** (403). Un **JWT** es un token **firmado, no cifrado**, con tres partes: cabecera, datos y firma. El servidor lo **verifica** en cada petición. Dale una **vida corta**, guárdalo preferiblemente en una **cookie HttpOnly**, no metas datos sensibles dentro y, sobre todo, **comprueba siempre que el usuario puede acceder al recurso concreto** que pide.
