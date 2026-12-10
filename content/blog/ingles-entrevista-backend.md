---
title: 'Entrevista técnica de backend en inglés: APIs, bases de datos y seguridad'
description: 'Preguntas típicas de backend en inglés (REST, códigos HTTP, SQL, índices, autenticación, caché, escalado) con respuestas modelo y una conversación sobre diseñar un endpoint.'
date: 2026-12-10
series: carrera
tags: [Carrera, Entrevistas, Inglés, Backend]
draft: true
---

Las entrevistas de backend en inglés suelen girar alrededor de cuatro temas: **APIs**, **bases de datos**, **seguridad** y **qué pasa cuando hay mucho tráfico**. Aquí tienes las preguntas más repetidas con respuestas modelo, y al final una conversación en la que diseñas un endpoint en voz alta.

> Las respuestas están pensadas para un nivel junior. No hace falta que suenes a arquitecto con 15 años de experiencia: hace falta que se note que **entiendes** lo que dices.

## APIs y HTTP

> **Interviewer:** What is a REST API?
>
> **You:** It's a way to design APIs around resources, like users or orders, identified by URLs. You use HTTP methods to say what you want to do: GET to read, POST to create, PUT or PATCH to update and DELETE to remove. It's stateless, which means every request contains all the information the server needs, and the responses are usually in JSON.

> **Interviewer:** Can you name some HTTP status codes and what they mean?
>
> **You:** Sure. 200 means OK, and 201 means a resource was created. 400 is a bad request, for example invalid data. 401 means the user isn't authenticated, and 403 means they're authenticated but don't have permission. 404 is not found, 429 is too many requests, and 500 is an unexpected error on the server.

> **Interviewer:** What's the difference between PUT and PATCH?
>
> **You:** PUT replaces the whole resource with the data you send, and PATCH only updates the fields you send. PUT is also idempotent: sending the same request twice leaves the resource in the same state.

> **Interviewer:** What does idempotent mean?
>
> **You:** An operation is idempotent if doing it many times has the same effect as doing it once. GET, PUT and DELETE should be idempotent. POST usually isn't: if you send it twice, you might create two orders. That's why payment APIs often use an idempotency key, so a retry doesn't charge the customer twice.

## Bases de datos

> **Interviewer:** SQL or NoSQL? How do you choose?
>
> **You:** SQL databases, like PostgreSQL, are great when the data has clear relationships and you need consistency, like users, orders and payments. NoSQL databases, like MongoDB, are more flexible with the structure and can scale horizontally more easily, which helps with things like logs or very variable data. For most business applications, I'd start with SQL.

> **Interviewer:** What is a database index?
>
> **You:** An index is a data structure that helps the database find rows faster, like the index of a book. Without it, the database has to scan the whole table. I'd add an index to columns used often in WHERE clauses or joins, like an email or a foreign key. The trade-off is that indexes use extra space and make writes a bit slower.

> **Interviewer:** What is the N+1 query problem?
>
> **You:** It happens when you run one query to get a list, and then one extra query for each item. For example, getting 100 posts and then running 100 queries to get each author. The fix is to get everything in one or two queries, with a JOIN or by loading all the authors at once with WHERE id IN.

> **Interviewer:** What is a transaction?
>
> **You:** A group of operations that must all succeed or all fail together. For example, transferring money: subtracting from one account and adding to another. If the second step fails, the transaction rolls back, so the money doesn't disappear.

## Seguridad

> **Interviewer:** What's the difference between authentication and authorization?
>
> **You:** Authentication is checking who you are, for example with a password or a token. Authorization is checking what you're allowed to do, for example, only admins can delete users. First you authenticate, then you authorize.

> **Interviewer:** How do you store passwords?
>
> **You:** Never in plain text and never with reversible encryption. I'd hash them with a slow algorithm designed for passwords, like bcrypt or Argon2, which also adds a salt automatically. When the user logs in, I hash the password they send and compare the hashes.

> **Interviewer:** How do you prevent SQL injection?
>
> **You:** By never building queries by concatenating user input. I use parameterized queries or an ORM, so the database treats the input as data and not as SQL code. I also validate the input on the server, because you can never trust what comes from the client.

## Rendimiento y escalado

> **Interviewer:** Your API is getting slow under load. What would you do?
>
> **You:** First, I'd measure: check the logs and metrics to find which endpoints are slow and why. Often it's the database, so I'd look for missing indexes or N+1 queries. Then I could add caching for data that doesn't change often, with something like Redis, add pagination to large responses, and move slow tasks, like sending emails, to a background queue. If the server itself is the limit, I'd scale horizontally behind a load balancer.

## Conversación: diseñar un endpoint

> **Interviewer:** Let's say we're building an online store. How would you design the endpoint to create an order?
>
> **You:** Okay. I'd use `POST /orders`. The client would send the product IDs and quantities, but not the prices. The server should calculate the prices from the database, because we can't trust prices that come from the frontend.
>
> **Interviewer:** Good point. What would the endpoint do, step by step?
>
> **You:** First, authenticate the user with their token. Then validate the body, for example with a schema library like Zod: the product IDs must exist and the quantities must be positive numbers. Then, inside a transaction, check the stock, create the order and decrease the stock. If something fails, the transaction rolls back. Finally, return 201 with the created order.
>
> **Interviewer:** What if the user clicks "Buy" twice?
>
> **You:** That's a classic problem. The frontend should disable the button while the request is in progress, but that's not enough. On the backend, I'd accept an idempotency key in a header. If a request arrives with a key that was already processed, I return the same order instead of creating a new one.
>
> **Interviewer:** And what errors would you return?
>
> **You:** 400 if the data is invalid, 401 if there's no valid token, 409 if there's not enough stock, which is a conflict with the current state, and 500 for unexpected errors, with a generic message so we don't leak internal details.

## Vocabulario de backend

| Inglés | Español |
| --- | --- |
| *endpoint* | ruta de una API |
| *request body* | cuerpo de la petición |
| *stateless* | sin estado |
| *to roll back* | deshacer (una transacción) |
| *foreign key* | clave foránea |
| *trade-off* | compromiso, lo que ganas y lo que pierdes |
| *to scale horizontally* | escalar añadiendo más servidores |
| *load balancer* | balanceador de carga |
| *background job / queue* | tarea en segundo plano / cola |
| *to leak* | filtrar (información sin querer) |

## Errores comunes

- **Confundir 401 y 403.** 401: no sé quién eres. 403: sé quién eres, pero no puedes.
- **Decir "I'd use MongoDB because it's faster"** sin más. Explica el *trade-off*.
- **No mencionar validación en el servidor** al diseñar un endpoint.
- **Proponer microservicios** para un problema pequeño. Empieza simple.
- **Olvidar los casos de error.** Diseñar es también decidir qué pasa cuando algo falla.

## Para profundizar

- En este blog: **Express: crea una API REST completa**, **Express avanzado: middlewares, manejo de errores y validación**, **SQL desde cero con SQLite** y **JWT: autenticación vs autorización**.
- Siguiente post: **entrevista fullstack en inglés**, donde diseñamos una funcionalidad completa.

En resumen: en backend te preguntarán por **REST y códigos HTTP, bases de datos (índices, transacciones, N+1), seguridad (auth, contraseñas, inyección SQL) y escalado**. Y al diseñar un endpoint, piensa en voz alta: **validar, autenticar, transacción, errores e idempotencia**.
