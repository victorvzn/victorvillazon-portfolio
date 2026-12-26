---
title: 'Arquitectura basada en eventos: qué es y cuándo usarla'
description: 'En vez de que un servicio llame a otros cinco, publica "pasó esto" y quien quiera reacciona. Eventos, productores, consumidores, colas y brokers explicados con una tienda online, con un ejemplo en Node.js y los problemas que trae.'
date: 2026-12-26
series: ingenieria
tags: [Ingeniería de software, Arquitectura, Backend]
draft: false
---

Cuando un cliente hace un pedido en una tienda online, pasan muchas cosas: hay que cobrar, reservar el stock, enviar un correo de confirmación, avisar al almacén, sumar puntos de fidelidad, actualizar las estadísticas...

La forma más directa de programarlo es que el código del pedido **llame a todo**:

```js
async function realizarPedido(pedido) {
  await guardarPedido(pedido)
  await reservarStock(pedido)
  await enviarCorreoConfirmacion(pedido)
  await avisarAlmacen(pedido)
  await sumarPuntos(pedido)
  await actualizarEstadisticas(pedido)
}
```

Funciona, pero tiene problemas:

- **Si falla el correo, falla todo el pedido**, aunque el correo no sea lo importante.
- **El cliente espera** a que terminen seis operaciones.
- **Cada funcionalidad nueva obliga a tocar esta función** ("ahora también hay que avisar a contabilidad").
- **El pedido "conoce" a todo el sistema**: está acoplado a todo.

## La idea: publicar lo que pasó

En una **arquitectura basada en eventos** (*event-driven architecture*), el código del pedido no llama a nadie. Solo **anuncia lo que pasó**:

> "Se realizó el pedido 123."

Y cada parte del sistema que esté interesada **reacciona** por su cuenta: el servicio de correo envía el correo, el almacén prepara el envío, el sistema de puntos suma puntos.

```text
                       ┌──→ Correo: envía la confirmación
Pedidos ──"PedidoRealizado"──┼──→ Almacén: prepara el envío
                       ├──→ Fidelidad: suma puntos
                       └──→ Estadísticas: actualiza el panel
```

Es el mismo patrón **Observer** que ves en `addEventListener`, pero a nivel de sistema.

## El vocabulario

| Término | Qué es |
| --- | --- |
| **Evento** | Un hecho que **ya ocurrió**, en pasado: `PedidoRealizado`, `PagoRechazado`, `UsuarioRegistrado` |
| **Productor** | Quien publica el evento (el servicio de pedidos) |
| **Consumidor** | Quien escucha y reacciona (correo, almacén, puntos) |
| **Broker** | El intermediario que recibe los eventos y los reparte: RabbitMQ, Apache Kafka, Amazon SQS/SNS, Redis, Google Pub/Sub... |
| **Cola** | Lista donde esperan los mensajes hasta que un consumidor los procesa |

Un evento suele llevar los datos necesarios para entenderlo:

```json
{
  "tipo": "PedidoRealizado",
  "id": "evt_8f2a",
  "ocurridoEn": "2026-12-10T15:30:00Z",
  "datos": { "pedidoId": 123, "clienteId": "c-45", "total": 180 }
}
```

## Un ejemplo en Node.js

Node.js trae `EventEmitter`, que sirve para ver la idea dentro de un solo programa:

```js
import { EventEmitter } from 'node:events'

const eventos = new EventEmitter()

// Consumidores: cada uno se suscribe a lo que le interesa
eventos.on('PedidoRealizado', (pedido) => {
  console.log(`📧 Correo de confirmación a ${pedido.email}`)
})

eventos.on('PedidoRealizado', (pedido) => {
  console.log(`📦 Almacén: preparar pedido ${pedido.id}`)
})

eventos.on('PedidoRealizado', (pedido) => {
  console.log(`⭐ Puntos: +${Math.floor(pedido.total / 10)} para ${pedido.email}`)
})

// Productor: solo guarda y anuncia
async function realizarPedido(pedido) {
  // await guardarPedido(pedido)
  eventos.emit('PedidoRealizado', pedido)
  return pedido
}

await realizarPedido({ id: 123, email: 'ana@ejemplo.com', total: 180 })
```

Añadir "avisar a contabilidad" es **añadir un consumidor**, sin tocar `realizarPedido`.

> Ojo: `EventEmitter` vive **en memoria**. Si el proceso se reinicia, los eventos pendientes se pierden, y si un consumidor lanza un error, afecta al productor. En sistemas reales con varios servicios se usa un **broker**, que guarda los mensajes hasta que se procesan.

## Lo que ganas

- **Desacoplamiento**: el productor no sabe quién escucha. Puedes añadir o quitar consumidores sin tocarlo.
- **Respuesta rápida**: el pedido se confirma al cliente y el resto se procesa **en segundo plano**.
- **Resiliencia**: si el servicio de correo está caído, los mensajes esperan en la cola y se envían cuando vuelve. El pedido no falla.
- **Escalabilidad**: si hay muchos pedidos, puedes poner más consumidores a procesar la cola.

## Lo que pagas

Nada es gratis. Los eventos traen problemas nuevos:

- **Consistencia eventual**: durante unos segundos, el pedido existe pero los puntos todavía no se sumaron. El sistema "termina" siendo consistente, pero no al instante.
- **Mensajes duplicados**: la mayoría de brokers garantizan entregar **al menos una vez**, así que un consumidor puede recibir el mismo evento dos veces. Los consumidores deben ser **idempotentes**: procesar el mismo evento dos veces debe dar el mismo resultado que una (por ejemplo, guardando los ids de eventos ya procesados).
- **Orden**: los eventos no siempre llegan en el orden en que ocurrieron.
- **Depurar es más difícil**: un flujo ya no se lee de arriba abajo en una función. Necesitas buenos **logs** y un id de correlación para seguir un pedido por todo el sistema.
- **Errores que nadie ve**: si un consumidor falla, ¿quién se entera? Se usan colas de mensajes fallidos (*dead letter queues*) y alertas.
- **Más infraestructura** que mantener.

## Cuándo usarla (y cuándo no)

| ✅ Buena idea | ❌ Probablemente no |
| --- | --- |
| Tareas que no necesitan terminar antes de responder al usuario (correos, notificaciones, informes) | El usuario necesita el resultado al momento ("¿se cobró o no?") |
| Varias partes del sistema reaccionan al mismo hecho | Solo hay un "consumidor" |
| Picos de trabajo que conviene absorber con una cola | Una aplicación pequeña con poco tráfico |
| Varios equipos o servicios independientes | Un equipo pequeño con un solo servicio |

Un punto de partida muy habitual y sencillo: mantener el flujo principal directo (guardar el pedido, cobrar) y mover a una **cola de tareas en segundo plano** lo secundario (correos, notificaciones). Ya tienes buena parte de los beneficios sin rediseñar todo el sistema.

## Errores comunes

- **Nombrar los eventos como órdenes** (`EnviarCorreo`) en vez de hechos (`PedidoRealizado`). Un evento dice **qué pasó**, no qué hacer.
- **Consumidores no idempotentes** que cobran o envían dos veces.
- **Usar eventos para todo**, incluido lo que debería ser una llamada directa.
- **No tener logs ni alertas** para los consumidores que fallan.
- **Meter en el evento datos sensibles** que no hacen falta.

## Para profundizar

- En esta serie: **Domain-Driven Design** (eventos de dominio) y **Patrones de diseño** (Observer).
- En este blog: **Prueba técnica: crea tu propio EventEmitter** y **Monorepo vs multirepo**.

En resumen: en una **arquitectura basada en eventos**, los servicios **publican lo que pasó** y otros **reaccionan** por su cuenta, normalmente a través de un **broker** con colas. Ganas **desacoplamiento, respuestas rápidas y resiliencia**, y pagas con **consistencia eventual, mensajes duplicados y depuración más difícil**. Empieza moviendo lo secundario a **tareas en segundo plano** antes de rediseñar todo.
