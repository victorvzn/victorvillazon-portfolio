---
title: 'Entrevista técnica de frontend en inglés: 12 preguntas con respuestas de ejemplo'
description: 'Las preguntas de HTML, CSS, JavaScript, accesibilidad y rendimiento que más se repiten en entrevistas de frontend en inglés, con respuestas modelo cortas y el vocabulario para darlas.'
date: 2026-12-31
series: carrera
tags: [Carrera, Entrevistas, Inglés, Frontend]
draft: false
---

En una entrevista técnica en inglés no te van a pedir discursos. Lo que funciona es una respuesta **corta y clara**: una definición en una frase, un ejemplo y, si puedes, **cuándo lo usarías**. Esa estructura te salva incluso si el inglés no te sale perfecto.

Aquí tienes una entrevista simulada de frontend con las preguntas que más se repiten. Lee las respuestas en voz alta: el objetivo es que se te queden las **estructuras**, no memorizar el texto.

> Todas estas preguntas tienen su post en español en este blog. Si una respuesta no te queda clara, búscala allí primero: en una entrevista se nota cuando entiendes algo y cuando lo recitas.

## HTML y accesibilidad

> **Interviewer:** What is semantic HTML, and why does it matter?
>
> **You:** Semantic HTML means using elements that describe the meaning of the content, like `header`, `nav`, `main`, `article` or `button`, instead of using `div` for everything. It matters for three reasons: accessibility, because screen readers use those elements to navigate the page; SEO, because search engines understand the structure better; and maintainability, because the code is easier to read.

> **Interviewer:** When would you use a button and when a link?
>
> **You:** A link, the `a` element, is for navigation: it takes you to another page or another part of the page. A button is for actions, like submitting a form or opening a modal. Using the right one matters because they behave differently with the keyboard and with screen readers.

> **Interviewer:** How do you make a website accessible?
>
> **You:** I start with semantic HTML and proper labels for form fields. I make sure everything works with the keyboard and that the focus is visible. I add meaningful alt text to images, and I check the color contrast. Then I test it with the keyboard only and with tools like Lighthouse. I only use ARIA when native HTML can't do the job.

## CSS

> **Interviewer:** Can you explain the CSS box model?
>
> **You:** Every element is a box made of four layers: the content, the padding around it, the border, and the margin outside. By default, the width only applies to the content, so padding and border make the box bigger. That's why I usually set `box-sizing: border-box`, so the width includes the padding and the border.

> **Interviewer:** Flexbox or Grid? How do you decide?
>
> **You:** Flexbox is one-dimensional: it's great for aligning items in a row or a column, like a navbar or the content of a card. Grid is two-dimensional: I use it when I need to control rows and columns at the same time, like a page layout or a gallery. In practice I combine both: Grid for the overall layout, and Flexbox inside the components.

> **Interviewer:** What is specificity?
>
> **You:** It's how the browser decides which rule wins when several rules target the same element. IDs are more specific than classes, and classes are more specific than element selectors. If two rules have the same specificity, the last one wins. I try to keep specificity low by using classes, so styles are easy to override.

## JavaScript

> **Interviewer:** What's the difference between `let`, `const` and `var`?
>
> **You:** `let` and `const` are block-scoped, and `var` is function-scoped. `const` doesn't allow reassignment, but if it holds an object, the object can still be modified. I use `const` by default, `let` when I need to reassign, and I avoid `var`, because its scope and hoisting behavior can cause bugs.

> **Interviewer:** What is a closure?
>
> **You:** A closure is when a function remembers the variables from the place where it was created, even after that outer function has finished. For example, a `createCounter` function can return another function that keeps incrementing a private `count` variable. Closures are used a lot for things like event handlers, debounce, or keeping data private.

> **Interviewer:** Can you explain the event loop?
>
> **You:** JavaScript runs on a single thread, so it can only do one thing at a time. When there's an asynchronous task, like a timer or a fetch request, the browser handles it in the background. When it's done, its callback goes into a queue. The event loop checks if the call stack is empty and, if it is, it takes the next callback from the queue. Promises go into the microtask queue, which has priority over timers.

> **Interviewer:** What's the difference between `==` and `===`?
>
> **You:** `===` compares the value and the type, without any conversion. `==` converts the types first, which leads to strange results, like `0 == ''` being true. I always use `===`.

## Rendimiento y navegador

> **Interviewer:** A page is loading slowly. How would you investigate?
>
> **You:** First, I'd measure instead of guessing. I'd run Lighthouse and look at the Core Web Vitals, and check the Network tab in DevTools. Common causes are large images, too much JavaScript, or blocking requests. Then I'd fix the biggest problem first: for example, compressing images to WebP, adding lazy loading, splitting the JavaScript bundle, or caching API responses.

> **Interviewer:** What happens when you type a URL in the browser and press Enter?
>
> **You:** The browser first finds the server's IP address through DNS. Then it opens a connection, with a TLS handshake if it's HTTPS, and sends an HTTP request. The server responds with the HTML. The browser parses it, downloads the CSS, JavaScript and images, builds the DOM and the CSSOM, and finally renders the page on the screen.

## La estructura que puedes usar siempre

Si te quedas en blanco, vuelve a esta plantilla:

1. **Definición en una frase**: *"X is..."* / *"X means..."*
2. **Ejemplo**: *"For example, ..."*
3. **Cuándo lo usas o por qué importa**: *"I use it when..."* / *"It matters because..."*

Y si no sabes la respuesta, sé honesto:

- *"I haven't worked with that directly, but my understanding is that..."*
- *"I'm not sure, but I would find out by..."*
- *"I don't know that one, but I'd love to learn about it."*

## Vocabulario técnico de frontend

| Inglés | Español |
| --- | --- |
| *screen reader* | lector de pantalla |
| *keyboard navigation* | navegación con teclado |
| *layout* | maquetación, disposición |
| *to override* | sobrescribir |
| *scope* | alcance (de una variable) |
| *to reassign* | reasignar |
| *callback* | función que se ejecuta después |
| *bundle* | paquete de JavaScript generado |
| *lazy loading* | carga diferida |
| *to render* | pintar, renderizar |
| *to parse* | analizar, interpretar |

## Errores comunes

- **Respuestas de un minuto y medio** para una definición. Sé breve y deja que te pregunten más.
- **Recitar definiciones de memoria** sin poder dar un ejemplo.
- **Traducir "en mi experiencia" como *"in my experience"* sin tenerla.** Si no lo has usado, dilo y explica cómo lo entenderías.
- **No preguntar cuando no entiendes la pregunta**: *"Could you rephrase that?"* es perfectamente válido.

## Para profundizar

- En este blog, cada tema tiene su post: HTML semántico, accesibilidad con teclado, modelo de caja, Flexbox y Grid, especificidad, `let`/`const`/`var`, closures, event loop, Core Web Vitals.
- Siguiente post: **la entrevista técnica de React en inglés**.

En resumen: responde con **definición → ejemplo → cuándo lo usas**, en dos o tres frases. Practica estas 12 preguntas en voz alta y, si no sabes algo, **dilo con honestidad** y explica cómo lo averiguarías.
