---
title: '¿Qué es un LLM? Cómo funciona la IA que escribe código, explicado sin matemáticas'
description: 'ChatGPT, Claude, Gemini, Copilot... todos son LLM. Qué es un modelo de lenguaje, qué son los tokens y la ventana de contexto, por qué "alucinan" y qué significa todo esto para ti como developer.'
date: 2026-12-11
series: ia
tags: [IA, LLM, Fundamentos]
draft: false
---

Usas IA para programar casi a diario: le preguntas por un error, le pides un componente o te autocompleta funciones en el editor. Pero ¿qué hay detrás? Entenderlo, aunque sea por encima, te convierte en alguien que **usa mejor** estas herramientas y que sabe **cuándo no fiarse** de ellas.

## La idea en una frase

Un **LLM** (*Large Language Model*, modelo de lenguaje grande) es un programa entrenado con una cantidad enorme de texto para hacer una cosa: **predecir qué texto viene a continuación**.

Eso es todo. Cuando le escribes "¿Cómo centro un div?", el modelo no "busca" la respuesta en una base de datos: **genera** una respuesta palabra a palabra, eligiendo en cada paso la continuación más probable según todo lo que vio durante su entrenamiento.

Lo sorprendente es que, cuando un modelo es lo bastante grande y se entrena con suficiente texto (libros, webs, documentación, código), para predecir bien el siguiente trozo **tiene que aprender** gramática, hechos, razonamiento y, sí, a programar.

## Cómo se entrena (muy resumido)

1. **Preentrenamiento**: el modelo lee billones de palabras y aprende a completar texto. Al terminar, sabe muchísimo, pero solo "completa", no conversa.
2. **Ajuste para conversar**: se le entrena con ejemplos de preguntas y buenas respuestas, y con valoraciones humanas de qué respuestas son mejores. Aquí aprende a ser útil, a seguir instrucciones y a negarse a cosas dañinas.

El resultado es un **modelo**: un archivo enorme con miles de millones de números (los *parámetros*) que codifican todo lo aprendido. Cuando usas un asistente de IA, estás enviando texto a ese modelo y recibiendo lo que genera.

## Tokens: la unidad de medida

Los modelos no trabajan con letras ni con palabras exactas, sino con **tokens**: trozos de texto. Una palabra común puede ser un token; una palabra larga o rara se parte en varios.

```text
"Hola mundo"              → ~2-3 tokens
"desarrollador frontend"  → ~4-5 tokens
"const total = 0;"        → ~6 tokens
```

Te importa porque:

- **Las APIs cobran por token**: tanto por lo que envías (entrada) como por lo que genera (salida).
- **Los límites se miden en tokens**: cuánto puede leer y cuánto puede escribir en una respuesta.

Como regla aproximada, en español **un token equivale a unos 3-4 caracteres**.

## La ventana de contexto: su memoria de trabajo

La **ventana de contexto** es la cantidad máxima de tokens que el modelo puede "tener en cuenta" a la vez: tu mensaje, la conversación anterior, los archivos que le pasas y su propia respuesta.

Y aquí va algo importante: **el modelo no recuerda nada entre peticiones**. Cuando una conversación parece tener memoria, es porque la aplicación **le reenvía toda la conversación** en cada mensaje. Lo verás en la práctica en el post **Cómo integrar una API de IA en Node.js**.

Consecuencias:

- Si la conversación es muy larga, las partes antiguas pueden quedar fuera o perder peso.
- El modelo **no conoce tu proyecto** salvo lo que le pases. Si le pides "arregla el bug del carrito" sin enseñarle el código, va a inventar cómo es tu carrito.

## Por qué "alucina"

Una **alucinación** es cuando el modelo genera algo **falso con total seguridad**: una función que no existe, una opción de configuración inventada, una librería que nunca se publicó.

Pasa porque el modelo **genera texto plausible**, no texto verificado. Si nunca vio la respuesta correcta, o la vio poco, produce algo que "suena bien". No miente a propósito: simplemente no sabe que no sabe.

Cómo protegerte:

- **Desconfía de lo muy específico**: nombres de funciones, parámetros, versiones, URLs.
- **Contrasta con la documentación oficial.**
- **Ejecuta y prueba** el código. Que compile no significa que haga lo correcto.
- **Pásale contexto real**: el error exacto, el código, la versión de la librería.

## La fecha de corte

Cada modelo se entrena con datos hasta una fecha (*training cutoff*). Lo que pasó después **no lo sabe**, salvo que la herramienta le dé acceso a búsquedas web o a documentación.

Por eso a veces te propone APIs antiguas de un framework que cambió hace poco. Si trabajas con una versión reciente, díselo o pásale la documentación.

## No es determinista

Si le haces la misma pregunta dos veces, puedes obtener **respuestas distintas**. El modelo elige entre varias continuaciones probables, con algo de variación. Para tu día a día significa:

- Si una respuesta no te convence, **pide otra** o reformula.
- No te fíes de que "la IA dijo X" como si fuera una verdad única.

## Qué sabe hacer bien y qué no

| Bien | Con cuidado |
| --- | --- |
| Explicar conceptos y errores | Datos muy recientes |
| Generar código repetitivo (formularios, tests, tipos) | Detalles exactos de APIs poco conocidas |
| Traducir código entre lenguajes | Cálculos largos sin herramientas |
| Resumir documentación | Decisiones de arquitectura sin conocer tu contexto |
| Proponer alternativas y revisar código | Seguridad: puede generar código vulnerable que "funciona" |

## Vocabulario que vas a oír

| Término | Qué significa |
| --- | --- |
| **Prompt** | El texto que le envías al modelo |
| **Token** | Un trozo de texto; la unidad de medida y de cobro |
| **Ventana de contexto** | Cuánto texto puede tener en cuenta a la vez |
| **Inferencia** | Usar el modelo ya entrenado para generar una respuesta |
| **Alucinación** | Una respuesta falsa generada con seguridad |
| **System prompt** | Instrucciones fijas que definen cómo debe comportarse (el "rol") |
| **Agente** | Un LLM que puede usar herramientas (leer archivos, ejecutar comandos) y hacer varias acciones seguidas para cumplir un objetivo |
| **RAG** | Darle al modelo documentos relevantes antes de responder. Lo vemos en su propio post |

## Errores comunes

- **Pensar que "sabe" o "entiende" como una persona.** Genera texto muy bien; no verifica lo que dice.
- **Copiar código sin entenderlo** porque "lo dijo la IA".
- **No darle contexto** y esperar que adivine cómo es tu proyecto.
- **Pegar contraseñas, claves de API o datos de clientes** en una herramienta de IA. Revisa la política de tu empresa antes de compartir código privado.
- **Pensar que siempre tiene la información más reciente.**

## Para profundizar

- En esta serie: **Prompt engineering para developers**, **Cómo integrar una API de IA en Node.js** y **¿Qué es RAG?**.

En resumen: un LLM es un modelo entrenado para **predecir el siguiente trozo de texto**, y de ahí salen sus sorprendentes capacidades. Trabaja con **tokens**, solo "ve" lo que cabe en su **ventana de contexto**, **no recuerda** nada entre peticiones y puede **alucinar** con mucha seguridad. Úsalo como un compañero rapidísimo al que siempre le revisas el trabajo.
