---
title: 'Entrevista fullstack en inglés: diseña una funcionalidad de punta a punta'
description: 'En las entrevistas fullstack es habitual un "mini system design": diseñar una funcionalidad completa, del botón a la base de datos. Una conversación entera en inglés, paso a paso, con las frases que necesitas.'
date: 2026-12-10
series: carrera
tags: [Carrera, Entrevistas, Inglés, Fullstack]
draft: true
---

En una entrevista **fullstack**, además de preguntas sueltas de frontend y backend, es muy común una pregunta abierta del tipo:

> *"How would you build a feature that lets users comment on a post?"*

Es un **system design** en pequeño: no hay una respuesta correcta, y lo que evalúan es **cómo ordenas el problema**, qué preguntas haces y si sabes conectar todas las piezas: interfaz, API, base de datos y lo que puede salir mal.

En este post vas a ver una conversación completa y la estructura que puedes reutilizar en cualquier pregunta de este tipo.

## La estructura en 6 pasos

| Paso | Qué haces | Frase para empezar |
| --- | --- | --- |
| 1. Requisitos | Preguntas qué tiene que hacer y qué no | *"Before I start, let me clarify the requirements."* |
| 2. Datos | Defines las tablas o entidades | *"Let's start with the data model."* |
| 3. API | Defines los endpoints | *"For the API, I'd have..."* |
| 4. Frontend | Explicas componentes y estados | *"On the frontend side..."* |
| 5. Casos límite | Errores, seguridad, rendimiento | *"Some edge cases to consider are..."* |
| 6. Mejoras | Qué harías con más tiempo o más usuarios | *"If this needed to scale, I would..."* |

## La conversación completa

### 1. Requisitos

> **Interviewer:** Let's design a comments feature for a blog. Users can comment on posts.
>
> **You:** Sounds good. Before I start, let me clarify a few requirements. Do users need to be logged in to comment?
>
> **Interviewer:** Yes.
>
> **You:** Can they edit or delete their comments? And do we need replies, like nested comments?
>
> **Interviewer:** They can delete them, but not edit. No replies for now.
>
> **You:** Okay. Roughly how many comments per post do we expect? A popular post could have thousands?
>
> **Interviewer:** Let's say most posts have fewer than 50, but some could have a few thousand.
>
> **You:** Got it. So I'll need pagination. And should new comments appear in real time for other readers?
>
> **Interviewer:** Not necessary. Refreshing is fine.

**Por qué importa este paso:** con cuatro preguntas has descartado complejidad (respuestas anidadas, tiempo real) y has descubierto un requisito clave (paginación). Saltarse este paso es el error número uno en estas entrevistas.

### 2. Modelo de datos

> **You:** Let's start with the data model. I'd have a `comments` table with an `id`, the `post_id`, the `user_id`, the `content`, and a `created_at` timestamp. I'd add an index on `post_id` and `created_at`, because we'll always query the comments of one post, ordered by date.
>
> **Interviewer:** Would you delete the row when a user deletes a comment?
>
> **You:** I'd probably use a soft delete: a `deleted_at` column. That way we keep the data for moderation, and we just hide it in the queries. But if there are privacy requirements, we might need a real delete.

### 3. API

> **You:** For the API, I'd have three endpoints:
>
> - `GET /posts/:postId/comments?cursor=...` to list them, with pagination.
> - `POST /posts/:postId/comments` to create one.
> - `DELETE /comments/:id` to delete one.
>
> For pagination, I'd use cursor-based pagination instead of page numbers, because if new comments are added while someone is scrolling, page numbers can show duplicates.
>
> **Interviewer:** What happens in the POST endpoint?
>
> **You:** First, check that the user is authenticated. Then validate the content: not empty and with a maximum length, say 2,000 characters. Then check that the post exists. Finally, insert the comment and return 201 with the new comment, including the author's name, so the frontend can show it right away.
>
> **Interviewer:** And the DELETE?
>
> **You:** The important part is authorization: only the author of the comment, or an admin, can delete it. Otherwise, I return 403.

### 4. Frontend

> **You:** On the frontend side, I'd have a `CommentList` component that loads the first page and has a "Load more" button, and a `CommentForm` component.
>
> I'd handle the loading, error and empty states: for example, "Be the first to comment" when there are none.
>
> When the user submits a comment, I'd disable the button while the request is in progress, to avoid duplicates, and then add the new comment to the top of the list. I could even do an optimistic update: show the comment immediately and remove it if the request fails.
>
> **Interviewer:** Anything about accessibility?
>
> **You:** Yes: the textarea needs a proper label, error messages should be announced to screen readers, and after posting, the focus should stay in a logical place, not jump to the top of the page.

### 5. Casos límite y seguridad

> **Interviewer:** What could go wrong?
>
> **You:** A few things. First, XSS: comments are user content, so I'd never render them as HTML. In React, rendering them as text is safe by default; I'd avoid `dangerouslySetInnerHTML`. Second, spam: I'd add rate limiting, for example a maximum of five comments per minute per user. Third, very long comments or empty ones, which the validation already covers. And finally, deleted posts: their comments shouldn't be accessible anymore.

### 6. Escalar y mejorar

> **Interviewer:** Imagine a post goes viral and gets thousands of comments per minute. What would you change?
>
> **You:** The first thing I'd do is cache the first page of comments, since most people only read those. I'd make sure the index is used and monitor the slow queries. If writes became a problem, I could put new comments in a queue and process them in the background. And if we needed real time, I'd consider WebSockets or server-sent events. But I wouldn't build any of that until the metrics show we need it.

## Frases útiles para pensar en voz alta

| Inglés | Cuándo usarla |
| --- | --- |
| *"Let me clarify the requirements first."* | Siempre al principio |
| *"I'll keep it simple for now and improve it later."* | Para no sobrediseñar |
| *"There's a trade-off here: ..."* | Al comparar dos opciones |
| *"I'd go with X because..."* | Al tomar una decisión |
| *"One edge case is..."* | Al hablar de casos límite |
| *"I'm assuming that... Is that okay?"* | Cuando supones algo |
| *"If this needed to scale, ..."* | Para cerrar con mejoras |

## Vocabulario

| Inglés | Español |
| --- | --- |
| *requirements* | requisitos |
| *data model* | modelo de datos |
| *soft delete* | borrado lógico (marcar como borrado) |
| *cursor-based pagination* | paginación por cursor |
| *optimistic update* | actualización optimista |
| *rate limiting* | limitar la cantidad de peticiones |
| *to go viral* | volverse viral |
| *to over-engineer* | complicar de más |

## Errores comunes

- **Empezar a dibujar tablas sin preguntar los requisitos.**
- **Diseñar para un millón de usuarios** desde el minuto uno. Empieza simple y escala cuando lo pidan.
- **Olvidar la autorización** (¿quién puede borrar?).
- **No mencionar seguridad**: XSS y validación son casi obligatorios en cualquier funcionalidad con contenido de usuarios.
- **Hablar solo de backend o solo de frontend.** En fullstack, conecta las dos partes.

## Para profundizar

- Posts anteriores de la serie: **entrevista de frontend**, **de React** y **de backend en inglés**.
- En este blog: **Seguridad en el frontend: XSS, CSRF, tokens y buenas prácticas** y **Diseño de APIs** en la serie Backend.

En resumen: en una pregunta de diseño fullstack sigue **requisitos → datos → API → frontend → casos límite → escalado**, piensa en voz alta, explica los **trade-offs** y empieza por la solución **más simple** que cumple los requisitos.
