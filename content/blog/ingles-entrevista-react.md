---
title: 'Entrevista técnica de React en inglés: preguntas, respuestas y un ejercicio en vivo'
description: 'Las preguntas de React que más salen en entrevistas en inglés (estado, props, useEffect, keys, rendimiento) con respuestas modelo y una conversación de live coding con un componente real.'
date: 2027-01-01
series: carrera
tags: [Carrera, Entrevistas, Inglés, React]
draft: false
---

Si la oferta dice React, la entrevista técnica en inglés va a tener una parte de **teoría de React** y, muchas veces, un pequeño **ejercicio en vivo**: construir o arreglar un componente mientras hablas. En este post practicamos las dos.

> Antes de practicar en inglés, asegúrate de entender cada concepto en español. Tienes la serie de React en **Frameworks**: estado, efectos, formularios, custom hooks, Context y rendimiento.

## Preguntas de teoría

> **Interviewer:** What's the difference between props and state?
>
> **You:** Props are the data a component receives from its parent. They're read-only: the component shouldn't change them. State is data that the component owns and can change over time, with `useState`. When the state changes, React re-renders the component. A common pattern is to keep the state in a parent and pass it down as props.

> **Interviewer:** Why do we need keys when we render lists?
>
> **You:** Keys help React identify which items changed, were added or were removed between renders. They should be stable and unique, like an ID from the database. Using the array index as a key can cause bugs when the list is reordered or filtered, for example, an input keeping the value of a different item.

> **Interviewer:** How does `useEffect` work?
>
> **You:** `useEffect` lets you synchronize a component with something outside React, like an API, a timer or a subscription. It runs after the render. The dependency array tells React when to run it again: if it's empty, it runs only once after the first render. If the effect creates something like a timer or a listener, it should return a cleanup function to remove it.

> **Interviewer:** When should you not use `useEffect`?
>
> **You:** When you can calculate something during the render. For example, if I have a list and a search term, I don't need an effect and an extra state for the filtered list: I can just filter it during the render. Also, if something happens because of a user action, like a click, the logic should go in the event handler, not in an effect.

> **Interviewer:** What is lifting state up?
>
> **You:** When two sibling components need the same data, you move the state to their closest common parent and pass it down as props. That way there's a single source of truth.

> **Interviewer:** How would you share state across many components?
>
> **You:** First, I'd check if lifting the state up is enough. If many components at different levels need it, like the logged-in user or the theme, I'd use Context. For more complex state with many actions, I'd combine Context with `useReducer`, or use a library like Zustand or Redux if the project already uses one.

> **Interviewer:** How do you optimize a slow React component?
>
> **You:** First, I'd measure with the React DevTools Profiler to find what's actually slow. Often the problem is unnecessary re-renders or an expensive calculation. Then I can use `memo` to skip re-rendering a component when its props don't change, `useMemo` for expensive calculations, and `useCallback` to keep functions stable. For long lists, virtualization helps a lot. But I don't add these everywhere, only where the profiler shows a problem.

> **Interviewer:** What's a custom hook?
>
> **You:** It's a function that starts with `use` and uses other hooks inside, so you can reuse stateful logic between components. For example, a `useFetch` hook that handles the loading, error and data states, so every component doesn't have to repeat that logic.

## Ejercicio en vivo: un buscador con filtro

> **Interviewer:** Let's do a small exercise. Build a component that shows a list of users and an input to filter them by name.
>
> **You:** Sure. Just to confirm: the list is static for now, or should I fetch it from an API?
>
> **Interviewer:** Static is fine.
>
> **You:** Okay. And the filter should be case-insensitive, I guess?
>
> **Interviewer:** Yes.
>
> **You:** Great. So, I'll have one piece of state: the search text. I won't store the filtered list in state, because I can calculate it from the users and the search text on every render. That keeps a single source of truth.
>
> *(escribiendo)* I'm creating the state with `useState`, initialized to an empty string. The input is controlled: its value comes from the state, and `onChange` updates it. Then I filter the users, comparing both in lowercase. And I render them in a list, using the user's `id` as the key.
>
> I'll also handle the empty case: if no user matches, I show a "No results" message.
>
> **Interviewer:** Nice. What would you change if the list came from an API with thousands of users?
>
> **You:** I'd probably move the filtering to the server and send the search term as a query parameter. In that case, I'd add a debounce, so I don't send a request on every keystroke, and I'd cancel the previous request with AbortController to avoid showing outdated results.

```jsx
import { useState } from 'react'

const USERS = [
  { id: 1, name: 'Ana Torres' },
  { id: 2, name: 'Luis Pérez' },
  { id: 3, name: 'María Quispe' }
]

export default function UserSearch() {
  const [search, setSearch] = useState('')

  const filteredUsers = USERS.filter(user =>
    user.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <label htmlFor="search">Search users</label>
      <input id="search" value={search} onChange={e => setSearch(e.target.value)} />

      {filteredUsers.length === 0
        ? <p>No results</p>
        : (
          <ul>
            {filteredUsers.map(user => <li key={user.id}>{user.name}</li>)}
          </ul>
        )}
    </div>
  )
}
```

Fíjate en lo que valoran de esa conversación: **preguntas antes de programar**, explicas **por qué** no guardas la lista filtrada en el estado, cuidas el **caso vacío** y la **accesibilidad** (el `label`) y, cuando te preguntan cómo escalarlo, das **soluciones concretas**.

## Frases útiles para hablar de React

| Inglés | Español |
| --- | --- |
| *to re-render* | volver a renderizar |
| *to pass down as props* | pasar hacia abajo como props |
| *single source of truth* | una única fuente de verdad |
| *controlled input* | input controlado |
| *dependency array* | array de dependencias |
| *cleanup function* | función de limpieza |
| *derived state* | estado derivado (calculado a partir de otro) |
| *to lift state up* | subir el estado |
| *keystroke* | pulsación de tecla |

## Errores comunes

- **Decir que `useEffect` "es como componentDidMount"** y nada más. Es una forma de sincronizar con el exterior.
- **Proponer Redux para todo.** Muestra que eliges la herramienta más simple que funciona.
- **Optimizar sin medir.** Menciona siempre el Profiler antes de `memo`.
- **Usar el índice como key** en el ejercicio en vivo. Lo van a notar.
- **Olvidar el estado vacío, de carga o de error.**

## Para profundizar

- En este blog: la serie de **React** en Frameworks, y **Rendimiento en React: memo, useMemo, useCallback y React Compiler**.
- Post anterior: **Entrevista técnica de frontend en inglés**.

En resumen: en React te van a preguntar por **props y estado, keys, useEffect, cómo compartir estado y rendimiento**. Responde con definición, ejemplo y cuándo lo usas, y en el ejercicio en vivo **explica tus decisiones** (por qué no guardas estado derivado, por qué esa key) mientras programas.
