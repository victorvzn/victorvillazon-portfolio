---
title: 'Preguntas de comportamiento en inglés: el método STAR con conversaciones reales'
description: '"Tell me about a time when..." es la pregunta que más bloquea en una entrevista en inglés. Aprende el método STAR y practica con 6 preguntas típicas y respuestas de ejemplo.'
date: 2026-12-28
series: carrera
tags: [Carrera, Entrevistas, Inglés, Habilidades blandas]
draft: false
---

Hay un tipo de pregunta que aparece en casi todas las entrevistas, sobre todo en empresas de EE. UU. y Europa: las **preguntas de comportamiento** (*behavioral questions*). Las reconoces porque empiezan así:

- *"Tell me about a time when..."* (Cuéntame alguna vez que...)
- *"Give me an example of..."* (Dame un ejemplo de...)
- *"Describe a situation where..."* (Describe una situación en la que...)

No preguntan qué **harías**, sino qué **hiciste**. La idea es que tu comportamiento pasado predice el futuro. Y como hay que contar una historia en inglés y sin preparación, es fácil enredarse. Para eso existe el método STAR.

## El método STAR

STAR son las iniciales de las cuatro partes de una buena respuesta:

| Letra | Significa | Qué cuentas | Peso |
| --- | --- | --- | --- |
| **S** | *Situation* (situación) | El contexto: dónde, cuándo, qué pasaba | 10% |
| **T** | *Task* (tarea) | Cuál era tu responsabilidad o el problema | 10% |
| **A** | *Action* (acción) | **Qué hiciste tú**, paso a paso | 60% |
| **R** | *Result* (resultado) | Qué pasó al final y qué aprendiste | 20% |

La parte más importante es la **A**. Y fíjate en un detalle: habla en **"I"**, no en **"we"**. Si dices "we fixed the bug", el entrevistador no sabe qué hiciste tú.

> ¿No tienes experiencia laboral? Usa proyectos personales, el bootcamp, la universidad, un trabajo anterior que no sea de tecnología o un proyecto en grupo. Lo que evalúan es **cómo actúas**, no dónde.

## 1. Un problema técnico difícil

> **Interviewer:** Tell me about a time you faced a difficult technical problem.
>
> **You:** **(S)** In my last project, a weather app, the data sometimes didn't show up, and there were no errors in the console.
>
> **(T)** I had to find out why, because I was presenting the project the following week.
>
> **(A)** First, I tried to reproduce the problem consistently. I noticed it only happened when I typed the city name fast. Then I used the Network tab in DevTools and saw that several requests were running at the same time, and an older response was arriving after the newest one. So I learned about AbortController and cancelled the previous request every time the user typed again.
>
> **(R)** The bug disappeared, and I also added a debounce, so the app made far fewer requests. The main lesson for me was to reproduce a bug before trying to fix it.

## 2. Un error que cometiste

> **Interviewer:** Tell me about a mistake you made and how you handled it.
>
> **You:** **(S)** At my first job, I pushed a change to a CSS file that broke the layout of the checkout page on mobile.
>
> **(T)** It was my responsibility, so I needed to fix it quickly and make sure it didn't happen again.
>
> **(A)** As soon as I noticed it, I told my lead. I didn't try to hide it. I reverted the commit, so the page worked again within ten minutes. Then I fixed the CSS properly and tested it on different screen sizes before opening a new pull request.
>
> **(R)** After that, I proposed adding screenshots of mobile and desktop to every pull request that changes styles, and the team adopted it. Now I always check mobile first.

**Por qué funciona:** reconoce el error **sin excusas**, cuenta qué hizo **en minutos** y termina con una **mejora para el equipo**. Esa es la respuesta que buscan.

## 3. Un desacuerdo con un compañero

> **Interviewer:** Describe a situation where you disagreed with a teammate.
>
> **You:** **(S)** In a group project, a teammate wanted to add Redux to manage the state of a small app.
>
> **(T)** I thought it would add too much complexity for the time we had, but I didn't want it to become a personal discussion.
>
> **(A)** I asked him what problem he wanted to solve with Redux. Then I suggested we write down the pros and cons of both options. We realized we only shared two pieces of state, so React Context was enough. I also said that if the app grew, we could move to Redux later.
>
> **(R)** We finished on time, and he told me later that he liked how we decided it together. I learned to focus the discussion on the problem, not on who is right.

## 4. Aprender algo rápido

> **Interviewer:** Give me an example of a time you had to learn something new quickly.
>
> **You:** **(S)** Two months ago, my team decided to add end-to-end tests with Playwright, and I had never used it.
>
> **(T)** I had one week to write the tests for the login flow.
>
> **(A)** I read the official getting-started guide and built a tiny example first, outside the project. Then I wrote the first test and asked a senior developer to review it early, instead of waiting until the end. His feedback saved me a lot of time.
>
> **(R)** I delivered the tests in five days, and now I help other teammates who are starting with Playwright.

## 5. Una fecha límite ajustada

> **Interviewer:** Tell me about a time you worked under a tight deadline.
>
> **You:** **(S)** We had to launch a landing page for a campaign in three days, and the design was still changing.
>
> **(T)** I was in charge of the whole frontend.
>
> **(A)** I asked the designer which sections were final and started with those. I made a list of "must-have" and "nice-to-have" features and shared it with my manager, so we agreed on priorities. I also sent short updates every afternoon, so nobody was surprised.
>
> **(R)** We launched on time with all the must-haves, and we added the animations the following week.

## 6. Algo de lo que estás orgulloso

> **Interviewer:** What's a project you're proud of?
>
> **You:** **(S)** I'm proud of my portfolio's blog. **(T)** I wanted to write about what I was learning, but I didn't want to depend on a paid platform. **(A)** I built it with Next.js and Markdown files, added search, and automated the publishing with GitHub Actions. **(R)** It now has more than fifty articles, and writing them helped me understand the topics much better.

## Prepara tu "banco de historias"

No necesitas una historia distinta para cada pregunta posible. Prepara **5 o 6 historias** y adáptalas:

| Historia | Sirve para preguntas sobre... |
| --- | --- |
| Un bug difícil que resolviste | problemas técnicos, perseverancia, depurar |
| Un error tuyo | errores, responsabilidad, aprender |
| Un desacuerdo | conflicto, trabajo en equipo, comunicación |
| Algo que aprendiste rápido | aprendizaje, adaptabilidad |
| Una entrega con poco tiempo | presión, prioridades, organización |
| Tu proyecto favorito | orgullo, motivación, iniciativa |

Escribe cada una en formato STAR, en inglés, en menos de 150 palabras. Practícalas en voz alta.

## Frases útiles

| Para... | Di... |
| --- | --- |
| Ganar unos segundos | *"That's a good question. Let me think for a second."* |
| Empezar la historia | *"Sure. A good example is when..."* |
| Contar tu acción | *"What I did was..."* / *"My first step was..."* |
| Explicar por qué | *"I decided to... because..."* |
| Dar el resultado | *"As a result, ..."* / *"In the end, ..."* |
| Cerrar con un aprendizaje | *"What I learned from that was..."* |

## Errores comunes

- **Hablar en "we" todo el tiempo.** Di qué hiciste **tú**.
- **Quedarte en la situación.** Si tardas un minuto en explicar el contexto, ya perdiste al entrevistador. Ve a la acción.
- **Inventar historias.** Te harán preguntas de seguimiento (*"Why did you choose that?"*) y se nota.
- **Elegir un "error" que en realidad es una virtud** ("trabajo demasiado"). Suena a respuesta ensayada.
- **No dar resultado.** Toda historia necesita un final, aunque sea "no salió bien y aprendí esto".
- **Hablar mal de compañeros o jefes anteriores.**

## Para profundizar

- Post anterior: **"Tell me about yourself": cómo presentarte en una entrevista en inglés**.
- Siguiente: frases para **pensar en voz alta durante un live coding**.

En resumen: las preguntas *"Tell me about a time..."* se responden con **STAR** (situación, tarea, acción, resultado), dedicando la mayor parte a **lo que hiciste tú**. Prepara **5 o 6 historias** reales y adáptalas a cada pregunta.
