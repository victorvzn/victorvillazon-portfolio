---
title: 'Cómo construir un chatbot con Python (en la terminal, con memoria y streaming)'
description: 'Un chatbot de verdad en menos de 50 líneas de Python con la API de Claude: historial de conversación, personalidad con el system prompt, respuestas que aparecen mientras se escriben y manejo de errores.'
date: 2027-01-01
series: ia
tags: [IA, Python, APIs]
draft: false
---

Vamos a construir un **chatbot en la terminal** con Python: escribes, responde, recuerda lo que hablasteis y las respuestas aparecen a medida que se generan, como en los chats de IA. Todo en menos de 50 líneas.

Usaremos la API de **Claude** con su SDK oficial para Python. Las ideas que aprenderás (historial, system prompt, streaming) son las mismas que usan todos los chatbots, incluidos los de las webs que usas a diario.

> Necesitas saber lo básico de Python: funciones, listas, diccionarios y bucles. Si no, empieza por **Python desde cero** y **Python: listas, tuplas, diccionarios y sets**.

## Paso 1: prepara el entorno

```bash
mkdir chatbot
cd chatbot
python -m venv .venv
```

Activa el entorno virtual (en Windows: `.venv\Scripts\activate`; en macOS y Linux: `source .venv/bin/activate`) e instala el SDK:

```bash
pip install anthropic
```

Si no sabes qué es un entorno virtual, lo explicamos en **Python: módulos, paquetes, pip y entornos virtuales**.

## Paso 2: las credenciales

Necesitas una cuenta en la **Claude Console** (`platform.claude.com`, distinta de la cuenta de claude.ai). Dos opciones:

- **En tu ordenador**, inicia sesión con la CLI de Anthropic (`ant auth login`): el SDK detecta la sesión y no necesitas copiar ninguna clave.
- **O crea una API key** en la Console y guárdala en la variable de entorno `ANTHROPIC_API_KEY`:

```bash
# Windows (PowerShell)
$env:ANTHROPIC_API_KEY = "tu-clave-aqui"

# macOS / Linux
export ANTHROPIC_API_KEY="tu-clave-aqui"
```

> Nunca escribas la clave dentro del código ni la subas a GitHub.

## Paso 3: una sola pregunta

Crea `chatbot.py` y empieza por lo mínimo:

```python
import anthropic

client = anthropic.Anthropic()  # lee las credenciales del entorno

respuesta = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    messages=[{"role": "user", "content": "Hola, ¿qué puedes hacer?"}],
)

for bloque in respuesta.content:
    if bloque.type == "text":
        print(bloque.text)
```

```bash
python chatbot.py
```

La respuesta llega como una lista de **bloques**. Nos quedamos con los de tipo `text`.

## Paso 4: el bucle de conversación (con memoria)

La API **no recuerda nada** entre peticiones. Para que el chatbot tenga memoria, **guardamos el historial en una lista** y lo enviamos completo cada vez:

```python
import anthropic

client = anthropic.Anthropic()
historial = []

while True:
    texto = input("\nTú: ").strip()
    if texto.lower() in ("salir", "exit"):
        break
    if not texto:
        continue

    historial.append({"role": "user", "content": texto})

    respuesta = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=16000,
        messages=historial,
    )

    # Guardamos la respuesta completa para el siguiente turno
    historial.append({"role": "assistant", "content": respuesta.content})

    texto_respuesta = "".join(b.text for b in respuesta.content if b.type == "text")
    print(f"\nBot: {texto_respuesta}")
```

Pruébalo: dile tu nombre y, dos mensajes después, pregúntale cómo te llamas. Lo recordará porque **le estás enviando la conversación entera**.

## Paso 5: dale personalidad con el system prompt

El **system prompt** define cómo se comporta el bot: su rol, su tono y sus límites.

```python
SYSTEM = """Eres Pixel, un tutor de programación para personas que empiezan.
- Respondes en español, de forma clara y breve (máximo 6 líneas salvo que pidan más).
- Cuando explicas código, usas ejemplos cortos en Python o JavaScript.
- Si te piden resolver un ejercicio, primero das una pista; la solución solo si la piden.
- Si no sabes algo, lo dices."""
```

Y lo pasas en cada petición con `system=SYSTEM`.

## Paso 6: streaming (las respuestas aparecen mientras se escriben)

Con `messages.stream` recibes el texto **a trozos**, a medida que se genera. Este es el chatbot completo:

```python
import anthropic

SYSTEM = """Eres Pixel, un tutor de programación para personas que empiezan.
- Respondes en español, de forma clara y breve (máximo 6 líneas salvo que pidan más).
- Cuando explicas código, usas ejemplos cortos en Python o JavaScript.
- Si te piden resolver un ejercicio, primero das una pista; la solución solo si la piden.
- Si no sabes algo, lo dices."""

client = anthropic.Anthropic()
historial = []

print("Pixel: ¡Hola! Pregúntame lo que quieras sobre programación. Escribe 'salir' para terminar.")

while True:
    texto = input("\nTú: ").strip()
    if texto.lower() in ("salir", "exit"):
        print("Pixel: ¡Hasta pronto!")
        break
    if not texto:
        continue

    historial.append({"role": "user", "content": texto})

    try:
        print("\nPixel: ", end="", flush=True)
        with client.messages.stream(
            model="claude-opus-5-5",
            max_tokens=64000,
            system=SYSTEM,
            messages=historial,
        ) as stream:
            for trozo in stream.text_stream:
                print(trozo, end="", flush=True)
            final = stream.get_final_message()

        print()
        historial.append({"role": "assistant", "content": final.content})

    except anthropic.AuthenticationError:
        print("\n[Error] Credenciales no válidas. Revisa tu sesión o tu ANTHROPIC_API_KEY.")
        break
    except anthropic.RateLimitError:
        print("\n[Error] Demasiadas peticiones. Espera un momento y vuelve a intentarlo.")
        historial.pop()  # quitamos el mensaje que no obtuvo respuesta
    except anthropic.APIConnectionError:
        print("\n[Error] No hay conexión con la API. Revisa tu internet.")
        historial.pop()
    except anthropic.APIStatusError as error:
        print(f"\n[Error] La API respondió con un error {error.status_code}.")
        historial.pop()
```

Fíjate en tres detalles:

- **`flush=True`** hace que cada trozo se muestre al momento, sin esperar a que haya una línea completa.
- **`stream.get_final_message()`** devuelve la respuesta completa al terminar, para guardarla en el historial.
- **Si una petición falla, quitamos el último mensaje del usuario** del historial (`historial.pop()`). Si no, la conversación quedaría con dos mensajes de usuario seguidos sin respuesta.

## Ideas para mejorarlo

- **Guardar la conversación en un archivo JSON** al salir y cargarla al empezar (lo vimos en **Python: archivos, JSON, CSV y manejo de errores**).
- **Comandos**: `/nuevo` para empezar de cero (vaciar el historial), `/guardar` para exportar la conversación.
- **Limitar el historial**: en conversaciones muy largas, cada petición envía más tokens y cuesta más. Puedes quedarte con los últimos N mensajes.
- **Ajustar el esfuerzo**: con `output_config={"effort": "low"}` el modelo piensa menos y responde más rápido, suficiente para una charla casual.
- **Darle documentos**: para que responda sobre tus propios apuntes, mira **¿Qué es RAG?**.
- **Una interfaz web**: con FastAPI (tienes **FastAPI: crea una API REST con Python en minutos**) y un frontend sencillo.

## Errores comunes

- **No guardar la respuesta del bot en el historial**: en el siguiente turno, el modelo no sabrá qué respondió.
- **Escribir la clave en el código.**
- **No manejar errores**: sin conexión o sin saldo, el programa se rompe con un error largo e incomprensible.
- **Dejar el historial crecer sin límite** en un chatbot que se usa mucho.
- **Olvidar `flush=True`** y pensar que el streaming no funciona.

## Para profundizar

- En esta serie: **¿Qué es un LLM?**, **Prompt engineering para developers** y **Cómo integrar una API de IA en Node.js**.
- [Documentación de la API de Claude](https://platform.claude.com/docs)

En resumen: un chatbot es un **bucle** que guarda la conversación en una **lista**, la envía completa en cada petición y añade la respuesta al **historial**. Con el **system prompt** le das personalidad, con **`messages.stream`** las respuestas aparecen mientras se escriben, y con un buen **manejo de errores** tu programa no se rompe cuando algo falla.
