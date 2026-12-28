---
title: 'Colas y eventos en AWS: SQS, SNS y EventBridge explicados con un ejemplo'
description: 'Por qué no hacerlo todo dentro de la petición HTTP: colas con SQS (visibilidad, reintentos y cola de mensajes fallidos), Lambda procesando lotes con batchItemFailures, notificaciones con SNS, eventos con EventBridge y tareas programadas con EventBridge Scheduler.'
date: 2026-12-28
series: devops
tags: [AWS, SQS, SNS, EventBridge, Arquitectura, Avanzado]
draft: false
---

Un usuario hace un pedido en tu tienda. Tu API tiene que: guardarlo en la base de datos, cobrar, enviar un email de confirmación, generar la factura en PDF, avisar al almacén y actualizar las estadísticas.

Si haces todo eso **dentro de la petición HTTP**, el usuario espera 8 segundos mirando un *spinner*. Y si el servicio de email falla, ¿se cancela el pedido?

La solución es **no hacerlo todo a la vez**: guardas el pedido, respondes al usuario y **dejas un mensaje** para que el resto se haga después, por separado. En AWS, eso se hace con **SQS**, **SNS** y **EventBridge**.

> En el post de arquitectura basada en eventos viste la idea; aquí la llevas a AWS. Necesitas saber crear Lambdas y darles permisos (posts de Lambda e IAM).

## Los tres servicios en una tabla

| Servicio | Qué es | Analogía | Úsalo para |
| --- | --- | --- | --- |
| **SQS** | Una **cola** de mensajes | La fila de pedidos de una cocina: cada pedido lo prepara **un** cocinero | Trabajo pendiente que alguien debe procesar |
| **SNS** | Un **tema** que reparte cada mensaje a **todos** sus suscriptores | Un altavoz: todos los que escuchan reciben el aviso | Avisar a varios sistemas o personas a la vez |
| **EventBridge** | Un **bus de eventos** con reglas que deciden quién recibe qué | Una centralita que reparte cada llamada según quién pregunte | Conectar servicios por eventos, y tareas programadas |

## SQS: colas de trabajo

### Cómo funciona una cola

1. Un **productor** (tu API) envía un mensaje a la cola: "genera la factura del pedido 123".
2. El mensaje espera en la cola.
3. Un **consumidor** (una Lambda, un contenedor) lo recibe y lo procesa.
4. Si lo procesa bien, lo **borra** de la cola. Si falla, el mensaje **vuelve a aparecer** y se reintenta.

La clave del punto 4 es el **tiempo de visibilidad** (*visibility timeout*): mientras un consumidor procesa un mensaje, este queda **oculto** para los demás durante, por ejemplo, 30 segundos. Si en ese tiempo no se borra (porque el consumidor falló o se colgó), vuelve a ser visible y otro lo intenta.

### Tipos de cola

- **Estándar**: casi sin límite de velocidad, pero un mensaje puede llegar **más de una vez** y **desordenado**.
- **FIFO** (*first in, first out*): mantiene el orden y evita duplicados, con menos velocidad máxima. El nombre debe terminar en `.fifo`.

Para la mayoría de los casos, **estándar**, y tu código preparado para recibir un mensaje repetido (lo vemos abajo).

### Paso 1: la cola y su cola de fallidos

¿Qué pasa con un mensaje que falla **siempre** (por ejemplo, el pedido no existe)? Se reintentaría eternamente. Para eso existe la **cola de mensajes fallidos** (*dead-letter queue*, **DLQ**): tras N intentos, el mensaje se mueve allí para que alguien lo revise.

1. **SQS** → **Crear cola** → Estándar → nombre `facturas-dlq`. Créala.
2. **Crear cola** → Estándar → nombre `facturas`:
   - **Tiempo de visibilidad**: al menos **6 veces** el *timeout* de la Lambda que la procesará (es la recomendación de AWS). Por ejemplo, 3 minutos para una Lambda de 30 segundos.
   - **Cola de mensajes fallidos**: activada, `facturas-dlq`, **número máximo de recepciones**: `3`.
3. Crea.

### Paso 2: enviar mensajes desde tu API

```js
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs'

const sqs = new SQSClient({})

await sqs.send(new SendMessageCommand({
  QueueUrl: process.env.COLA_FACTURAS_URL, // https://sqs.us-east-1.amazonaws.com/123456789012/facturas
  MessageBody: JSON.stringify({ pedidoId: '123', email: 'ana@ejemplo.com' })
}))
```

Tu API responde al usuario **al instante**: la factura se generará en segundo plano. El rol de la API necesita `sqs:SendMessage` sobre esa cola.

### Paso 3: una Lambda que procesa la cola

Crea una Lambda `generar-factura` y, en **Agregar desencadenador**, elige **SQS** → `facturas`:

- **Tamaño del lote**: `10` (recibe hasta 10 mensajes por invocación).
- **Informar de errores de elementos del lote** (*Report batch item failures*): **activado**. Ahora verás por qué.

El rol de la Lambda necesita `sqs:ReceiveMessage`, `sqs:DeleteMessage` y `sqs:GetQueueAttributes` sobre la cola (la política administrada `AWSLambdaSQSQueueExecutionRole` los incluye).

```js
export const handler = async (event) => {
  const fallidos = []

  for (const record of event.Records) {
    try {
      const { pedidoId, email } = JSON.parse(record.body)
      await generarFactura(pedidoId, email)
    } catch (error) {
      console.error(JSON.stringify({ mensaje: 'Fallo al generar factura', messageId: record.messageId, error: error.message }))
      fallidos.push({ itemIdentifier: record.messageId })
    }
  }

  // Solo los mensajes fallidos vuelven a la cola; el resto se borra
  return { batchItemFailures: fallidos }
}
```

Sin `batchItemFailures`, si **uno** de los 10 mensajes falla y lanzas un error, **los 10** vuelven a la cola, y los 9 buenos se procesan **otra vez**. Con él, solo se reintenta el que falló.

### Prepárate para los duplicados

SQS estándar garantiza que cada mensaje llega **al menos una vez**, no **exactamente una vez**. Tu consumidor debe ser **idempotente**: procesar el mismo mensaje dos veces debe dar el mismo resultado que una.

Por ejemplo: antes de generar la factura, comprueba si el pedido **ya tiene** factura. Si la tiene, no hagas nada.

## SNS: un mensaje, muchos destinos

Con SQS, cada mensaje lo procesa **un** consumidor. Pero el pedido nuevo le interesa a **varios**: facturación, almacén, estadísticas. Podrías enviar tres mensajes desde la API... o publicar **uno** en un tema de **SNS** al que se suscriben las tres colas:

```bash
                         ┌─→ cola "facturas"     → Lambda generar-factura
API → tema "pedido-creado" ├─→ cola "almacen"      → Lambda avisar-almacen
                         └─→ cola "estadisticas" → Lambda actualizar-stats
```

Este patrón se llama **fan-out** (abanico). Lo bueno: añadir un cuarto sistema es **suscribir una cola más**, sin tocar la API.

```js
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns'

const sns = new SNSClient({})

await sns.send(new PublishCommand({
  TopicArn: process.env.TEMA_PEDIDOS_ARN,
  Message: JSON.stringify({ pedidoId: '123', total: 59.9 })
}))
```

Al suscribir una cola SQS a un tema SNS, activa la **entrega de mensajes sin procesar** (*raw message delivery*): así el `body` del mensaje en la cola es exactamente tu JSON, sin un sobre de SNS alrededor.

SNS también envía a **emails**, **SMS** y **URLs** (webhooks). Ya lo usaste en el post de CloudWatch para las alarmas.

## EventBridge: eventos con reglas

**EventBridge** va un paso más allá: publicas **eventos** en un **bus**, y las **reglas** deciden quién recibe qué, **filtrando por el contenido**.

```js
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge'

const eventbridge = new EventBridgeClient({})

await eventbridge.send(new PutEventsCommand({
  Entries: [{
    EventBusName: 'tienda',
    Source: 'tienda.pedidos',
    DetailType: 'PedidoCreado',
    Detail: JSON.stringify({ pedidoId: '123', total: 250, pais: 'PE' })
  }]
}))
```

Una regla con este **patrón de eventos** solo deja pasar los pedidos de más de 200:

```json
{
  "source": ["tienda.pedidos"],
  "detail-type": ["PedidoCreado"],
  "detail": {
    "total": [{ "numeric": [">", 200] }]
  }
}
```

Y su **destino** puede ser una Lambda, una cola SQS, un tema SNS, otro bus... Muchos servicios de AWS (S3, ECS, CodePipeline...) y de terceros (Stripe, Shopify...) publican sus propios eventos en EventBridge, así que puedes reaccionar a ellos de la misma forma.

### Tareas programadas con EventBridge Scheduler

El "cron" de AWS. Con **EventBridge Scheduler** ejecutas una Lambda (u otro destino) a una hora fija:

```bash
cron(0 8 * * ? *)      # todos los días a las 8:00
rate(15 minutes)       # cada 15 minutos
```

Puedes elegir la **zona horaria** (por ejemplo, `America/Lima`), para que "las 8:00" sean las 8:00 de tu país y no las de Londres. Ideal para el informe diario, limpiar datos viejos o enviar recordatorios.

## ¿Cuál elijo?

| Necesito... | Usa |
| --- | --- |
| Que un trabajo se haga, con reintentos, aunque el consumidor esté caído un rato | **SQS** |
| Avisar a varios sistemas del mismo hecho | **SNS** (+ una cola SQS por sistema) |
| Enviar cada evento a distintos destinos según su contenido | **EventBridge** |
| Ejecutar algo a una hora o cada X tiempo | **EventBridge Scheduler** |

En la práctica se combinan: EventBridge o SNS para **repartir**, y SQS delante de cada consumidor para **amortiguar** y **reintentar**.

## Tu turno

1. Crea la cola `facturas` con su DLQ (máximo 3 recepciones).
2. Envía un mensaje desde la consola (**Enviar y recibir mensajes**) y procésalo con una Lambda que lo escriba en los logs.
3. Haz que la Lambda lance un error si el `pedidoId` es `"malo"`. Envía un mensaje con ese valor y comprueba que, tras 3 intentos, termina en `facturas-dlq`.
4. Envía un lote con mensajes buenos y uno malo y comprueba en los logs que, con `batchItemFailures`, los buenos no se reprocesan.
5. Crea un horario en EventBridge Scheduler que llame a una Lambda cada 5 minutos, con zona horaria `America/Lima`. Bórralo al terminar.

## Errores comunes

- **Hacer todo dentro de la petición HTTP** y que el usuario espere (o que un fallo del email cancele el pedido).
- **Sin cola de mensajes fallidos**: un mensaje imposible se reintenta para siempre.
- **Tiempo de visibilidad más corto que el *timeout* de la Lambda**: el mensaje reaparece mientras aún se procesa y se ejecuta dos veces.
- **No usar `batchItemFailures`**: un mensaje malo hace reprocesar todo el lote.
- **Consumidores no idempotentes**: un mensaje duplicado envía dos emails o cobra dos veces.
- **Olvidar la zona horaria** en las tareas programadas.

## Para profundizar

- [Usar Lambda con SQS (documentación oficial, en inglés)](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html)
- [Patrones de eventos de EventBridge (documentación oficial, en inglés)](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-patterns.html)

En resumen: no hagas todo dentro de la petición. **SQS** guarda trabajo pendiente en una **cola**, con **tiempo de visibilidad**, reintentos y una **DLQ** para los mensajes imposibles; procésala con Lambda usando **`batchItemFailures`** y código **idempotente**. **SNS** reparte un mensaje a **todos** sus suscriptores (fan-out), **EventBridge** lo envía según **reglas** sobre su contenido y **EventBridge Scheduler** es tu cron con zona horaria.
