---
title: 'Logs en producción: qué registrar, cómo y qué nunca escribir'
description: 'console.log sirve en tu ordenador, pero en producción necesitas logs útiles. Niveles de log, logs estructurados en JSON, ids de petición, qué datos nunca registrar y herramientas como pino, con ejemplos en Node.js.'
date: 2026-12-20
series: devops
tags: [DevOps, Node.js, Backend]
draft: false
---

Un usuario escribe: "No puedo pagar". Son las 11 de la noche, la aplicación está en un servidor al que no tienes acceso directo y no puedes poner un `console.log` y volver a probar. ¿Qué pasó?

La respuesta está en los **logs**: el registro de lo que hizo tu aplicación. Si los escribiste bien, encontrarás el error en minutos. Si no, vas a ciegas.

## console.log no basta

En desarrollo, esto funciona:

```js
console.log('pago fallido')
console.log(error)
```

En producción, con miles de peticiones por minuto, esos mensajes no te dicen **cuándo**, **a quién**, **en qué petición** ni **qué tan grave** fue. Y es imposible buscarlos o filtrarlos.

## 1. Niveles de log

Cada mensaje tiene un **nivel** que indica su importancia:

| Nivel | Cuándo | Ejemplo |
| --- | --- | --- |
| `fatal` | La aplicación no puede seguir | No se puede conectar a la base de datos al arrancar |
| `error` | Algo falló y alguien debería mirarlo | El cobro con la pasarela de pagos falló |
| `warn` | Algo raro, pero la aplicación sigue | Una petición tardó 8 segundos; se usó un valor por defecto |
| `info` | Eventos importantes del negocio | Pedido creado, usuario registrado, servidor arrancado |
| `debug` | Detalle para depurar | Los parámetros con los que se llamó a una función |

En producción normalmente se registran `info` y superiores; `debug` se activa solo cuando hace falta investigar algo.

## 2. Logs estructurados (en JSON)

En vez de frases sueltas, cada log es un **objeto JSON** con campos:

```text
❌ Pago fallido para el pedido 123 del usuario 45: tarjeta rechazada
```

```json
✅ {"level":"error","time":"2026-12-10T23:04:12.120Z","msg":"Pago fallido","pedidoId":123,"usuarioId":45,"motivo":"tarjeta_rechazada","requestId":"req_8f2a"}
```

¿Por qué? Porque las herramientas de logs pueden **filtrar y buscar por campos**: "todos los errores del usuario 45", "cuántos pagos fallaron por `tarjeta_rechazada` hoy". Con frases, eso es imposible.

## 3. Un id por petición

Una petición pasa por varias funciones y genera varios logs. Si cada log lleva el **mismo `requestId`**, puedes reconstruir **todo lo que pasó** en esa petición. Y si devuelves ese id al usuario en el mensaje de error ("Código: req_8f2a"), soporte puede encontrar el problema exacto.

## Un ejemplo con pino

**pino** es una de las librerías de logs más usadas en Node.js (rápida y con salida en JSON). Con **pino-http** registras cada petición de Express automáticamente:

```bash
npm install pino pino-http
```

```js
import express from 'express'
import pino from 'pino'
import pinoHttp from 'pino-http'
import { randomUUID } from 'node:crypto'

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  // Oculta automáticamente campos sensibles si aparecen en un log
  redact: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.tarjeta']
})

const app = express()

app.use(pinoHttp({
  logger,
  genReqId: (req) => req.headers['x-request-id'] ?? randomUUID()
}))

app.post('/pagos', async (req, res) => {
  const { pedidoId } = req.body ?? {}
  try {
    // await cobrar(pedidoId)
    req.log.info({ pedidoId }, 'Pago realizado')
    res.json({ ok: true })
  } catch (error) {
    // req.log ya incluye el id de la petición
    req.log.error({ err: error, pedidoId }, 'Pago fallido')
    res.status(500).json({ error: 'No se pudo procesar el pago', codigo: req.id })
  }
})

app.listen(3000, () => logger.info({ puerto: 3000 }, 'Servidor arrancado'))
```

En desarrollo, el JSON es incómodo de leer. Puedes instalar `pino-pretty` como dependencia de desarrollo y usarlo solo en local:

```bash
node server.js | npx pino-pretty
```

## Qué registrar

- **Arranque y parada** de la aplicación, con la versión.
- **Cada petición**: método, ruta, código de estado y duración (pino-http lo hace solo).
- **Errores**, con el stack trace y el contexto (ids, no datos personales).
- **Eventos de negocio importantes**: pedido creado, pago realizado, usuario registrado.
- **Llamadas a servicios externos** que fallan o tardan demasiado.

## Lo que nunca debes escribir en un log

Los logs se guardan durante meses, los leen muchas personas y a veces se envían a servicios externos. **Nunca** registres:

- **Contraseñas** (ni siquiera las incorrectas).
- **Tokens, cookies de sesión, claves de API.**
- **Datos de tarjetas** de crédito.
- **Datos personales** innecesarios: documentos de identidad, direcciones, datos de salud. Usa el **id** del usuario, no su nombre y correo.
- **El body completo** de las peticiones "por si acaso".

Un log con datos sensibles es una **fuga de datos esperando a ocurrir**. Además, en muchos países hay leyes de protección de datos personales que lo regulan.

## Dónde van los logs

En producción, tu aplicación escribe los logs en la **salida estándar** (`stdout`) y la plataforma se encarga de recogerlos. Luego se consultan en herramientas como:

- El panel de logs de tu plataforma (Vercel, Render, Railway, Fly.io...).
- **AWS CloudWatch**, **Google Cloud Logging**.
- Servicios especializados: **Datadog**, **Grafana Loki**, **Better Stack**, **Sentry** (este último, centrado en errores).

No escribas logs en archivos dentro del servidor: se pierden si el servidor se reinicia y llenan el disco.

## Logs, métricas y trazas

Los logs son una de las tres patas de la **observabilidad**:

| | Qué responde | Ejemplo |
| --- | --- | --- |
| **Logs** | ¿Qué pasó exactamente? | "El pago del pedido 123 falló por tarjeta rechazada" |
| **Métricas** | ¿Cuánto? ¿Con qué frecuencia? | "El 2% de los pagos falló en la última hora" |
| **Trazas** | ¿Por dónde pasó y cuánto tardó cada parte? | "La petición tardó 3 s: 2,8 s esperando a la pasarela de pagos" |

Para empezar, unos buenos logs y **alertas** sobre los errores ya te ponen por delante de muchos proyectos.

## Errores comunes

- **Solo `console.log`** con frases sin contexto.
- **Registrar datos sensibles**: contraseñas, tokens, tarjetas.
- **Demasiado ruido**: miles de logs `debug` en producción que esconden lo importante y cuestan dinero.
- **Tragarse los errores**: un `catch` vacío, sin log.
- **No incluir un id de petición** que permita seguir un problema.
- **No mirar nunca los logs** hasta que algo explota. Configura alertas para los errores.

## Para profundizar

- En esta serie: **Staging vs producción** y **CI/CD con GitHub Actions**.
- En este blog: **Express avanzado: middlewares, manejo de errores y validación con Zod**.

En resumen: en producción, los logs deben tener **nivel**, ser **estructurados (JSON)** e incluir un **id de petición** y el contexto necesario (ids, no datos personales). Usa una librería como **pino**, escribe en **stdout** y deja que la plataforma los recoja. Y nunca, nunca, registres **contraseñas, tokens ni datos sensibles**.
