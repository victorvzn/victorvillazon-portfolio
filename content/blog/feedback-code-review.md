---
title: 'Dar y recibir feedback en un code review sin dramas'
description: 'Los comentarios en un pull request pueden doler si no sabes leerlos ni escribirlos. Cómo recibir una revisión sin tomártelo personal, cómo responder y cómo revisar el código de otros siendo junior.'
date: 2026-12-16
series: carrera
tags: [Carrera, Habilidades blandas, Git]
draft: false
---

Abres tu primer pull request en el trabajo y, a la hora, tiene **14 comentarios**. Se te cae el alma a los pies: "Lo hice fatal".

Casi nunca es así. Un **code review** (revisión de código) es el proceso por el que otra persona del equipo lee tu código antes de que se una a `main`. Sirve para **encontrar errores, compartir conocimiento y mantener el código coherente**. Catorce comentarios suelen significar que alguien se tomó en serio ayudarte.

> Si todavía no sabes cómo funciona un pull request, empieza por **Git en equipo: ramas, pull requests y conflictos paso a paso**.

## Recibir feedback

### Separa el código de ti

La regla más importante: **comentan tu código, no a ti**. "Esta función es difícil de leer" no significa "eres mal programador". Significa "esta función es difícil de leer". Nada más.

### Lee cada comentario con buena intención

Por escrito, todo suena más seco de lo que es. Un "¿Por qué hiciste esto así?" suele ser una **pregunta de verdad**, no un ataque. Léelo con el tono más amable posible.

### Cómo responder

| Situación | Respuesta |
| --- | --- |
| Tiene razón | "¡Buen punto! Corregido en el último commit." |
| No entiendes el comentario | "No termino de entenderlo, ¿te refieres a mover la validación al hook? ¿Me pones un ejemplo?" |
| Tienes un motivo | "Lo hice así porque la API a veces devuelve `null` aquí. ¿Se te ocurre una forma más clara de manejarlo?" |
| No estás de acuerdo | "Entiendo la idea, pero creo que separarlo complica la lectura porque solo se usa aquí. ¿Lo hablamos en una llamada corta?" |
| Es un cambio grande que no toca ahora | "Totalmente de acuerdo. Como cambia bastante, ¿lo hago en otro PR? He creado el ticket TICKET-210." |

Y algunas costumbres:

- **Responde a todos los comentarios**, aunque sea con un "Hecho ✅".
- **No discutas más de dos mensajes** por escrito. Si no os ponéis de acuerdo, una llamada de cinco minutos lo resuelve mejor.
- **Agradece**: "Gracias por la revisión, aprendí lo del `useMemo`".
- **Apunta los comentarios que se repiten**. Si siempre te dicen lo mismo, es lo siguiente que tienes que aprender.

### Ponlo fácil antes de pedir revisión

Muchos comentarios se evitan antes de abrir el PR:

- **Revisa tu propio diff** en GitHub antes de pedir revisión. Encontrarás `console.log` olvidados y código comentado.
- **PRs pequeños**: 200 líneas se revisan bien; 2.000 líneas, no.
- **Una buena descripción**: qué hace, cómo probarlo y capturas si cambia algo visual.

## Dar feedback (sí, también siendo junior)

Te van a pedir que revises código de otras personas, incluso de gente con más experiencia. Puedes aportar mucho: **un junior que no entiende un código es una señal de que el código no es claro**.

### Comenta el código, no a la persona

| ❌ | ✅ |
| --- | --- |
| "Esto está mal." | "Creo que aquí puede fallar si `items` llega vacío: `items[0].price` daría error." |
| "¿Por qué no usaste un map?" | "¿Qué te parece usar `map` aquí? Creo que quedaría más corto: (ejemplo)" |
| "No se entiende nada." | "Me costó entender esta función. ¿Le ponemos un nombre más descriptivo, como `calcularTotalConDescuento`?" |
| "Usa const." | "nit: aquí podría ser `const`, porque no se reasigna." |

### Etiquetas para que se entienda la importancia

Muchos equipos marcan los comentarios para que el autor sepa cuáles son obligatorios:

- **`nit:`** (de *nitpick*, detalle menor): un detalle, no bloquea. "nit: falta un espacio".
- **`question:`**: una pregunta, no una petición de cambio.
- **`suggestion:`**: una idea que el autor puede aceptar o no.
- **Sin etiqueta o `blocking:`**: hay que cambiarlo antes del merge (un bug, un problema de seguridad).

### Qué mirar en una revisión

1. **¿Hace lo que dice el ticket?** Pruébalo si puedes.
2. **¿Hay casos que fallen?** Vacíos, nulos, errores de red, el usuario que hace doble clic.
3. **¿Se entiende?** Nombres, funciones demasiado largas.
4. **¿Hay tests** para lo nuevo?
5. **Detalles**: estilo, nombres, código muerto. Esto, al final y con `nit:`.

### Y di lo que está bien

Un review no es solo encontrar fallos. "¡Qué limpio quedó este hook!" o "No conocía `structuredClone`, me lo apunto" también son feedback, y hacen que la gente quiera que la revises.

## Errores comunes

- **Tomarte los comentarios como algo personal.**
- **Defender cada línea** en vez de escuchar.
- **Arreglar en silencio** sin responder a los comentarios.
- **Discusiones eternas por escrito** en lugar de una llamada corta.
- **Revisar solo el estilo** (espacios, comillas) y no si el código funciona.
- **Aprobar sin leer** ("LGTM") para quedar bien. *LGTM* significa *Looks Good To Me*: úsalo cuando de verdad lo revisaste.

## Para profundizar

- En este blog: **Git en equipo**, **Cómo escribir buenos mensajes de commit y pull requests** y **Código limpio para juniors**.

En resumen: al **recibir** feedback, separa el código de ti, lee con buena intención y responde a todo. Al **darlo**, comenta el código y no a la persona, explica el porqué, marca la importancia (`nit:`, `question:`) y di también lo que está bien. Un buen code review hace mejor el código **y** al equipo.
