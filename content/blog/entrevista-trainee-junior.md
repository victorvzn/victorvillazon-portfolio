---
title: 'Entrevista para trainee o junior: las preguntas que te harán y cómo responderlas'
description: 'Una entrevista simulada completa para un puesto trainee o junior: RR. HH., teoría, tus proyectos y preguntas incómodas como "no tienes experiencia". Con respuestas de ejemplo y qué evalúan en cada una.'
date: 2026-12-23
series: carrera
tags: [Carrera, Entrevistas]
draft: false
---

En el post **Cómo preparar una prueba técnica y una entrevista de frontend junior** vimos las fases del proceso y cómo resolver ejercicios en vivo. Aquí vamos a lo concreto: **una entrevista simulada de principio a fin** para un puesto trainee o junior, con respuestas de ejemplo y lo que el entrevistador está evaluando en cada pregunta.

Primero, una aclaración importante:

| | Trainee | Junior |
| --- | --- | --- |
| Experiencia | Ninguna o casi ninguna | Algo: prácticas, freelance, primer empleo o proyectos serios |
| Qué esperan | Que **aprendas rápido** y tengas buena base | Que resuelvas tareas sencillas **con algo de autonomía** |
| Qué evalúan más | Actitud, fundamentos, curiosidad | Fundamentos, proyectos, cómo trabajas en equipo |

En los dos casos, **nadie espera que lo sepas todo**. Esperan que tengas base, que sepas aprender y que sea agradable trabajar contigo.

## Parte 1: la entrevista con RR. HH.

**"Cuéntame sobre ti."**

> "Soy desarrolladora frontend en formación. Hace un año empecé a aprender HTML, CSS y JavaScript por mi cuenta y luego hice un bootcamp de React. Mi proyecto favorito es una app de tareas con filtros y guardado en localStorage, que está publicada en Vercel. Antes trabajaba en atención al cliente, y eso me ayudó a pensar en el usuario final. Ahora busco mi primer puesto en un equipo donde pueda aprender de gente con más experiencia, y me interesa esta empresa porque..."

**Qué evalúan:** que te sepas explicar en 1-2 minutos y que tengas un motivo para estar ahí.

**"¿Por qué quieres trabajar aquí?"**

> "Estuve mirando su producto y me gustó que lo usan pequeños negocios. También leí en su blog que hacen code reviews y pair programming con los juniors, que es justo como quiero aprender."

**Qué evalúan:** que hayas investigado. "Porque necesito trabajo" es sincero, pero no suma.

**"¿Cuáles son tus expectativas salariales?"**

> "Según lo que he investigado para puestos junior en esta ciudad, estaría entre X e Y. Pero me gustaría conocer el rango que tienen para el puesto."

**Qué evalúan:** que tengas una idea realista. Investiga antes; nunca digas un número al azar.

## Parte 2: preguntas de teoría

En trainee y junior, la teoría suele ser de **fundamentos**. Responde con **definición, ejemplo y cuándo lo usas**:

**"¿Qué diferencia hay entre `let`, `const` y `var`?"**

> "`const` y `let` tienen alcance de bloque; `var`, de función. `const` no se puede reasignar, aunque si guarda un objeto sí puedo cambiar sus propiedades. Uso `const` por defecto, `let` cuando necesito reasignar, como un contador, y evito `var`."

**"¿Qué pasa cuando haces un `fetch`?"**

> "`fetch` hace una petición HTTP y devuelve una promesa. Uso `await` para esperar la respuesta, compruebo `response.ok` porque `fetch` no falla con un 404, y luego convierto la respuesta con `response.json()`. Lo envuelvo en `try/catch` para mostrar un mensaje si falla la red."

**"¿Cómo centrarías un elemento?"**

> "Con Flexbox en el padre: `display: flex`, `justify-content: center` y `align-items: center`. O con Grid y `place-items: center`."

**"¿Qué es Git y para qué usas las ramas?"**

> "Git guarda el historial de cambios del código. Las ramas sirven para trabajar en una tarea sin tocar `main`: creo una rama, hago commits, la subo y abro un pull request para que la revisen."

> Si no sabes una respuesta: **"No lo sé con seguridad. Creo que es así... pero lo comprobaría en la documentación."** Inventar se nota y resta mucho más que reconocerlo.

## Parte 3: tus proyectos

Esta es la parte donde más se gana o se pierde en un puesto trainee. Te dirán: **"Enséñame un proyecto y explícamelo."** Prepara uno con esta estructura:

1. **Qué problema resuelve** (en una frase).
2. **Con qué lo hiciste** y **por qué** elegiste eso.
3. **Lo más difícil** y cómo lo resolviste.
4. **Qué mejorarías** si tuvieras más tiempo.

> "Es un buscador de recetas que consume una API pública. Lo hice con React y Vite. Lo más difícil fue que, al escribir rápido, a veces aparecían resultados viejos: llegaba antes la respuesta de una búsqueda anterior. Lo resolví cancelando la petición anterior con AbortController. Si tuviera más tiempo, añadiría tests y paginación."

Después vienen las preguntas de seguimiento. **Aquí se nota si el proyecto es tuyo**:

- "¿Por qué usaste `useEffect` aquí?"
- "¿Qué pasa si la API tarda 10 segundos?"
- "Si tuvieras que añadir favoritos, ¿dónde guardarías los datos?"

> Si usaste IA o un tutorial para hacerlo, no pasa nada, **siempre que entiendas cada línea**. Antes de la entrevista, repasa tu código y pregúntate "¿por qué está esto aquí?". Si no sabes responder, estúdialo o quítalo.

## Parte 4: las preguntas incómodas

**"No tienes experiencia laboral. ¿Por qué deberíamos contratarte?"**

> "Es verdad que no tengo experiencia en una empresa, pero sí tengo proyectos publicados que muestran que sé llevar algo de principio a fin. Aprendo rápido: React lo aprendí en dos meses mientras trabajaba. Y de mi trabajo anterior traigo cosas que no se ven en el código: hablar con clientes, cumplir plazos y trabajar en equipo."

**Qué evalúan:** que no te derrumbes y que conviertas lo que tienes en argumentos.

**"¿Cuál es tu mayor debilidad?"**

> "Me cuesta pedir ayuda: a veces paso demasiado tiempo atascada antes de preguntar. Ahora me pongo un límite: si en 30 minutos no avanzo, pregunto, explicando lo que ya probé."

**Qué evalúan:** autoconocimiento. Una debilidad **real**, pero no grave para el puesto, y **qué haces para mejorarla**. Nada de "soy demasiado perfeccionista".

**"¿Dónde te ves en cinco años?"**

> "Me veo como desarrolladora con autonomía, que domina bien el frontend y que ya ayuda a otras personas que empiezan, como ahora espero que me ayuden a mí."

**"¿Qué haces cuando no sabes resolver algo?"**

> "Primero leo bien el error y busco en la documentación. Luego intento reproducir el problema en un ejemplo pequeño. Si después de un rato no avanzo, pregunto a alguien del equipo contándole qué probé. También uso IA, pero para entender el problema, no para copiar sin revisar."

## Parte 5: tus preguntas

Al final te preguntarán si tienes preguntas. Para trainee y junior, estas funcionan muy bien:

- "¿Cómo acompañan a las personas junior los primeros meses?"
- "¿Qué esperan que haya logrado después de tres meses?"
- "¿Cómo son las revisiones de código en el equipo?"

## Lo que de verdad evalúan (resumen)

| Lo que crees que evalúan | Lo que evalúan de verdad |
| --- | --- |
| Que lo sepas todo | Que tengas buena base y sepas aprender |
| Que tu código sea perfecto | Que expliques tus decisiones |
| Que nunca te equivoques | Cómo reaccionas cuando no sabes algo |
| Años de experiencia | Proyectos que puedas defender |
| Un inglés o un discurso perfecto | Que te comuniques con claridad |

## Errores comunes

- **Llevar proyectos que no entiendes** (copiados de un tutorial o hechos con IA sin revisar).
- **Disculparte todo el rato** por ser junior. Ya lo saben: por eso te entrevistan para ese puesto.
- **Inventar respuestas de teoría.**
- **Hablar mal de tu trabajo anterior** o de un bootcamp.
- **No preparar la pregunta del salario.**
- **No tener ninguna pregunta al final.**

## Para profundizar

- En este blog: **Cómo preparar una prueba técnica y una entrevista de frontend junior**, **Un CV de developer que pase los filtros** y toda la serie **Ejercicios** para practicar.
- Si la entrevista es en inglés: el módulo **Entrevistas en inglés** de esta misma serie.

En resumen: en una entrevista trainee o junior no buscan a alguien que lo sepa todo, sino a alguien con **buenos fundamentos**, **proyectos que entiende y puede defender**, **honestidad** cuando no sabe algo y **ganas de aprender**. Prepara tus respuestas, pero no las memorices: practícalas en voz alta.
