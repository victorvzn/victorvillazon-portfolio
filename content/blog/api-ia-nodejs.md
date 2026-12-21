---
title: 'Cómo integrar una API de IA en Node.js: de tu primera llamada a un endpoint con streaming'
description: 'Paso a paso con la API de Claude y su SDK oficial: tu primera petición, el system prompt, conversaciones con historial, respuestas en streaming con Express y cómo proteger tu clave y tu factura.'
date: 2026-12-21
series: ia
tags: [IA, Node.js, APIs]
draft: false
---

Usar una IA desde el chat es una cosa. **Meterla dentro de tu propia aplicación** es otra: un resumen automático de reseñas, un asistente en tu web, una clasificación de tickets de soporte... Todo eso se hace llamando a la **API** de un modelo desde tu backend.

En este post lo hacemos con la API de **Claude** (de Anthropic) y su SDK oficial para JavaScript. Las ideas (mensajes, roles, tokens, streaming) son las mismas en casi todas las APIs de IA.

> Necesitas Node.js 20 o superior y saber lo básico de `async/await` y de Express. Si no, empieza por **Node.js desde cero** y **Express desde cero**.

## Paso 1: prepara el proyecto

```bash
mkdir mi-app-ia
cd mi-app-ia
npm init -y
npm pkg set type=module
npm install @anthropic-ai/sdk
```

`type=module` permite usar `import` y `await` en el nivel superior de los archivos.

## Paso 2: las credenciales

Para usar la API necesitas una cuenta en la **Claude Console** (`platform.claude.com`), que es distinta de la cuenta de claude.ai.

- **En tu ordenador, para probar**, lo más cómodo es iniciar sesión desde la terminal con la CLI de Anthropic (`ant auth login`): el SDK detecta esa sesión solo y no tienes que copiar ninguna clave.
- **En un servidor** (o si prefieres), crea una **API key** en la Console y guárdala en una variable de entorno llamada `ANTHROPIC_API_KEY`.

Si usas una clave, crea un archivo `.env`:

```bash
ANTHROPIC_API_KEY=tu-clave-aqui
```

Y añádelo **inmediatamente** a `.gitignore`:

```bash
echo ".env" >> .gitignore
```

> **Nunca** pongas la clave en el código ni la subas a GitHub. Y nunca llames a la API **desde el frontend**: cualquiera podría ver tu clave en las DevTools y gastar en tu nombre. Siempre desde tu backend.

## Paso 3: tu primera llamada

Crea `index.js`:

```js
import Anthropic from '@anthropic-ai/sdk'

// Lee las credenciales del entorno (ANTHROPIC_API_KEY o tu sesión de la CLI)
const client = new Anthropic()

const response = await client.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  messages: [
    { role: 'user', content: 'Explica qué es una API REST en dos frases, para alguien que empieza.' }
  ]
})

// La respuesta llega como una lista de bloques: nos quedamos con los de texto
for (const block of response.content) {
  if (block.type === 'text') console.log(block.text)
}
```

Ejecútalo (con `--env-file`, Node carga tu `.env` sin instalar nada más):

```bash
node --env-file=.env index.js
```

Las partes de la petición:

| Campo | Qué es |
| --- | --- |
| `model` | Qué modelo usar |
| `max_tokens` | El máximo de tokens que puede generar en la respuesta. Si se queda corto, la respuesta se corta |
| `messages` | La conversación: una lista de mensajes con `role` (`user` o `assistant`) y `content` |

## Paso 4: el system prompt

El **system prompt** son instrucciones fijas que definen **cómo debe comportarse** el modelo en tu aplicación: su rol, su tono, qué debe y qué no debe hacer.

```js
const response = await client.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  system: 'Eres el asistente de una tienda de zapatillas. Respondes en español, en un máximo de 3 frases. Si te preguntan algo que no tenga que ver con la tienda, lo dices amablemente.',
  messages: [{ role: 'user', content: '¿Tienen envíos a Arequipa?' }]
})
```

Un buen system prompt es como el prompt de un buen developer: **contexto, tarea, restricciones y formato**. Lo vimos en **Prompt engineering para developers**.

## Paso 5: conversaciones con historial

Lo más importante que hay que entender de estas APIs: **no tienen memoria**. Cada petición es independiente. Si quieres una conversación, **tú guardas el historial y lo envías entero** en cada petición:

```js
const messages = []

async function chat(texto) {
  messages.push({ role: 'user', content: texto })

  const response = await client.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    messages
  })

  const respuesta = response.content
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join('')

  // Guardamos también la respuesta del modelo para el siguiente turno
  messages.push({ role: 'assistant', content: response.content })
  return respuesta
}

console.log(await chat('Me llamo Lucía y estoy aprendiendo React.'))
console.log(await chat('¿Cómo me llamo y qué estoy aprendiendo?'))
```

La segunda respuesta sabe tu nombre porque **le enviaste los mensajes anteriores**. Y ojo: como se envía todo cada vez, **las conversaciones largas cuestan más tokens**.

## Paso 6: streaming con Express

Una respuesta larga puede tardar varios segundos. En lugar de dejar al usuario mirando una pantalla vacía, puedes enviarle el texto **a medida que se genera**, como hacen los chats de IA. Eso es **streaming**.

```bash
npm install express
```

Crea `server.js`:

```js
import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const app = express()
const client = new Anthropic()

app.use(express.json())

app.post('/api/resumen', async (req, res) => {
  const { texto } = req.body

  // Valida siempre lo que llega del cliente
  if (typeof texto !== 'string' || texto.trim() === '' || texto.length > 10000) {
    return res.status(400).json({ error: 'Envía un texto de hasta 10.000 caracteres' })
  }

  try {
    const stream = client.messages.stream({
      model: 'claude-opus-5-5',
      max_tokens: 64000,
      system: 'Resumes textos en español en 3 viñetas cortas.',
      messages: [{ role: 'user', content: texto }]
    })

    res.setHeader('Content-Type', 'text/plain; charset=utf-8')

    // Cada trozo de texto se envía al navegador en cuanto llega
    stream.on('text', (trozo) => res.write(trozo))

    const final = await stream.finalMessage()
    if (final.stop_reason === 'refusal') {
      res.write('\n\n(El modelo no pudo responder a esta petición.)')
    }
    res.end()
  } catch (error) {
    console.error(error)
    if (error instanceof Anthropic.RateLimitError) {
      if (!res.headersSent) return res.status(429).json({ error: 'Demasiadas peticiones, prueba en un momento' })
    } else if (!res.headersSent) {
      return res.status(500).json({ error: 'No se pudo generar el resumen' })
    }
    res.end()
  }
})

app.listen(3000, () => console.log('Servidor en http://localhost:3000'))
```

```bash
node --env-file=.env server.js
```

Y en el frontend, lees la respuesta por trozos con `fetch`:

```js
const response = await fetch('/api/resumen', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ texto: textarea.value })
})

const reader = response.body.getReader()
const decoder = new TextDecoder()
resultado.textContent = ''

while (true) {
  const { done, value } = await reader.read()
  if (done) break
  resultado.textContent += decoder.decode(value, { stream: true })
}
```

## Errores y casos que debes manejar

- **`stop_reason`**: dice por qué terminó la respuesta. `end_turn` es lo normal; `max_tokens` significa que se cortó por el límite; `refusal`, que el modelo declinó responder.
- **Errores de la API**: el SDK lanza errores con tipo (`Anthropic.AuthenticationError`, `Anthropic.RateLimitError`, `Anthropic.APIError`...). Compruébalos del más específico al más general y **no** compares el texto del mensaje.
- **Reintentos**: el SDK ya reintenta automáticamente los errores temporales (2 veces por defecto). No hace falta que escribas tu propio bucle.

> **Para producción**: si una petición se rechaza (`refusal`), la API puede reintentarla sola con otro modelo. Se activa con la versión beta del cliente: `client.beta.messages.create({ ..., betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })`. Consulta la documentación de *refusals and fallbacks* antes de usarlo.

## Cuánto cuesta (y cómo no llevarte un susto)

Las APIs de IA cobran **por token**, de entrada y de salida, y cada modelo tiene su precio (consúltalo en la web de precios de la API). Para no llevarte sorpresas:

- **Pon un límite de gasto** en la Console.
- **Limita el tamaño de lo que aceptas** (como el `texto.length > 10000` del ejemplo).
- **Añade rate limiting** a tu endpoint para que nadie lo llame mil veces por minuto. Lo vimos en **Express avanzado: middlewares, manejo de errores y validación**.
- **Exige que el usuario haya iniciado sesión** antes de usar funciones de IA en una app pública.
- **Ajusta el esfuerzo**: con `output_config: { effort: 'low' }` el modelo piensa menos y responde más rápido y barato. Para tareas sencillas, como resumir, suele bastar.

## Errores comunes

- **Llamar a la API desde el frontend** con la clave a la vista.
- **Subir el `.env`** a GitHub.
- **Esperar que recuerde** conversaciones sin enviarle el historial.
- **No validar la entrada** del usuario ni limitar su tamaño.
- **Dar por buena cualquier respuesta**: si la salida se usa para algo importante (datos, decisiones), valídala.
- **No manejar errores**: la API puede fallar, como cualquier servicio externo.

## Para profundizar

- En esta serie: **¿Qué es un LLM?**, **¿Qué es RAG?** y **Cómo construir un chatbot con Python**.
- [Documentación de la API de Claude](https://platform.claude.com/docs)

En resumen: instala el **SDK oficial**, guarda las credenciales en el **entorno** (nunca en el código ni en el frontend), envía `model`, `max_tokens` y `messages`, usa el **system prompt** para definir el comportamiento y recuerda que **tú gestionas el historial**. Con `messages.stream` y Express puedes mostrar la respuesta **mientras se genera**. Y protege tu factura con **validación, límites y rate limiting**.
