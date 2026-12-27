---
title: '¿Qué es RAG? Cómo hacer que una IA responda con tus propios documentos'
description: 'RAG (Retrieval-Augmented Generation) es la técnica detrás de los chatbots que "conocen" la documentación de una empresa. Qué problema resuelve, cómo funciona paso a paso, qué son los embeddings y un ejemplo mínimo en JavaScript.'
date: 2026-12-27
series: ia
tags: [IA, LLM, RAG]
draft: false
---

Quieres un asistente que responda preguntas sobre **la documentación de tu empresa**: las políticas de devoluciones, el manual del producto, las preguntas frecuentes. Pero el modelo de IA **no conoce esos documentos**: no estaban en su entrenamiento.

Tienes dos opciones obvias, y las dos fallan:

- **Preguntarle sin más**: se inventará la respuesta (alucinará).
- **Pegarle todos los documentos en cada pregunta**: si son pocos, puede funcionar, pero si son cientos de páginas, es lento, caro y a veces ni siquiera caben en la ventana de contexto.

**RAG** es la solución intermedia: **buscar solo los trozos relevantes** y dárselos al modelo junto con la pregunta.

## RAG en una frase

**RAG** (*Retrieval-Augmented Generation*, generación aumentada con recuperación) significa:

1. **Recuperar** (*retrieval*): buscar en tus documentos los fragmentos que tienen que ver con la pregunta.
2. **Aumentar** (*augmented*): añadir esos fragmentos al prompt.
3. **Generar** (*generation*): que el modelo responda **basándose en esos fragmentos**.

Es como un examen a libro abierto: el modelo no necesita saberse tus documentos de memoria, solo tiene que leer las páginas correctas antes de responder.

## El flujo completo

### Preparación (una vez)

1. **Junta tus documentos**: PDFs, páginas web, archivos Markdown, tickets...
2. **Divídelos en trozos** (*chunks*) de unos pocos párrafos. Así puedes recuperar solo lo relevante, no un manual entero.
3. **Indexa** los trozos para poder buscarlos rápido.

### En cada pregunta

1. El usuario pregunta: "¿Cuántos días tengo para devolver un producto?".
2. **Buscas** los trozos más relacionados con la pregunta.
3. **Construyes el prompt** con la pregunta y esos trozos.
4. El modelo **responde** usando esa información (y puede citar de dónde la sacó).

## ¿Cómo se buscan los trozos relevantes?

### Búsqueda por palabras clave

La forma más sencilla: buscar los trozos que comparten más palabras con la pregunta. Funciona razonablemente bien y es fácil de entender. Su problema: si el usuario pregunta "¿puedo **cambiar** mis zapatillas?" y el documento dice "**devoluciones**", no las relaciona.

### Búsqueda semántica con embeddings

Un **embedding** es una forma de convertir un texto en una lista de números (un *vector*) que representa su **significado**. Textos con significados parecidos tienen vectores parecidos, aunque usen palabras distintas.

```text
"¿Puedo cambiar mis zapatillas?"     → [0.12, -0.48, 0.91, ...]
"Política de devoluciones y cambios" → [0.10, -0.45, 0.88, ...]   ← ¡muy parecidos!
"Horario de la tienda"               → [-0.70, 0.33, 0.05, ...]
```

Para buscar, conviertes la pregunta en un embedding y buscas los trozos con los vectores **más cercanos**. Los embeddings se generan con modelos especializados, y se suelen guardar en una **base de datos vectorial** (o en una base de datos normal con soporte para vectores, como PostgreSQL con la extensión pgvector).

En la práctica, muchos sistemas **combinan las dos búsquedas** (palabras clave y semántica): se llama *búsqueda híbrida*.

## Un ejemplo mínimo en JavaScript

Para ver la idea sin instalar nada, hagamos la parte de **recuperación** con una búsqueda por palabras clave muy simple, y construyamos el prompt que se enviaría al modelo:

```js playground=rag
const documentos = [
  { id: 'devoluciones', texto: 'Tienes 30 días desde la entrega para devolver un producto sin usar. El reembolso llega en 5 días hábiles.' },
  { id: 'envios', texto: 'Los envíos a Lima tardan 2 días y a provincias entre 3 y 5 días. El envío es gratis desde 150 soles.' },
  { id: 'tallas', texto: 'Si la talla de tus zapatillas no te queda, puedes cambiarlas gratis en los primeros 30 días.' },
  { id: 'pagos', texto: 'Aceptamos tarjeta, Yape y transferencia bancaria.' }
]

const normalizar = (texto) => texto
  .toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '') // quita tildes
  .match(/[a-z0-9]+/g) ?? []

const PALABRAS_VACIAS = new Set(['de', 'la', 'el', 'en', 'un', 'una', 'y', 'a', 'los', 'las', 'para', 'si', 'mi', 'mis', 'tengo', 'cuantos', 'que', 'puedo', 'dias'])

function buscar(pregunta, cantidad = 2) {
  const palabras = normalizar(pregunta).filter(p => !PALABRAS_VACIAS.has(p))

  return documentos
    .map(doc => {
      const textoDoc = normalizar(doc.texto)
      const coincidencias = palabras.filter(p => textoDoc.some(t => t.startsWith(p.slice(0, 5)))).length
      return { ...doc, coincidencias }
    })
    .filter(doc => doc.coincidencias > 0)
    .toSorted((a, b) => b.coincidencias - a.coincidencias)
    .slice(0, cantidad)
}

const pregunta = '¿Cuántos días tengo para devolver mis zapatillas?'
const relevantes = buscar(pregunta)

const prompt = `Responde usando SOLO la información de estos documentos.
Si la respuesta no está en ellos, di que no lo sabes.

${relevantes.map(doc => `<documento id="${doc.id}">${doc.texto}</documento>`).join('\n')}

Pregunta: ${pregunta}`

console.log(relevantes.map(doc => doc.id))
console.log(prompt)
```

El resultado son los documentos `devoluciones` y `tallas`, y un prompt listo para enviar al modelo con la API (lo explicamos en **Cómo integrar una API de IA en Node.js**). Fíjate en dos instrucciones clave del prompt:

- **"Usa SOLO la información de estos documentos"**: reduce las alucinaciones.
- **"Si no está, di que no lo sabes"**: mejor un "no lo sé" que una respuesta inventada.

Un sistema real cambiaría la función `buscar` por embeddings o búsqueda híbrida, pero **la estructura es exactamente esta**.

## Cuándo usar RAG (y cuándo no)

| Situación | ¿RAG? |
| --- | --- |
| Muchos documentos que cambian (manuales, FAQ, tickets) | ✅ Sí |
| Necesitas citar la fuente de cada respuesta | ✅ Sí |
| Pocos documentos que caben de sobra en el contexto | ❌ Pásalos enteros, es más simple |
| Quieres que el modelo cambie su estilo o formato | ❌ Eso se consigue con el prompt (o con ajuste fino del modelo) |
| Datos que cambian cada segundo (stock, precios) | ⚠️ Mejor que el modelo consulte tu API con una herramienta (*tool use*) |

> Los modelos actuales tienen ventanas de contexto enormes. Antes de montar un sistema RAG completo, prueba si pasando los documentos enteros ya funciona bien. Es mucho más sencillo de mantener.

## Lo que hace que un RAG funcione bien (o mal)

- **Cómo partes los documentos**: trozos demasiado pequeños pierden el contexto; demasiado grandes meten ruido.
- **La calidad de la búsqueda**: si no recuperas el trozo correcto, el modelo no puede responder bien. La mayoría de los problemas de un RAG están aquí, no en el modelo.
- **Documentos actualizados**: si el índice tiene la política de devoluciones de hace dos años, responderá con la de hace dos años.
- **Permisos**: no recuperes documentos que el usuario no debería ver.
- **Medir**: prepara una lista de preguntas con sus respuestas correctas y comprueba cuántas acierta tu sistema cada vez que lo cambias.

## Errores comunes

- **Montar RAG cuando bastaba con pasar los documentos enteros.**
- **No decirle al modelo que se limite a los documentos**, y que mezcle lo que "sabe" con lo que leyó.
- **No revisar qué trozos se recuperan** cuando una respuesta sale mal.
- **Ignorar los permisos** y exponer documentos internos.
- **No medir**: "parece que funciona" no basta.

## Para profundizar

- En esta serie: **¿Qué es un LLM?**, **Cómo integrar una API de IA en Node.js** y **Cómo construir un chatbot con Python**.

En resumen: **RAG** consiste en **buscar** los fragmentos relevantes de tus documentos, **añadirlos al prompt** y dejar que el modelo **responda basándose en ellos**. La búsqueda puede ser por palabras clave, por **embeddings** (significado) o híbrida. Antes de montarlo, comprueba si te basta con pasar los documentos enteros, y cuando lo montes, **mide** si recupera los trozos correctos.
