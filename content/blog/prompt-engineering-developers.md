---
title: 'Prompt engineering para developers: cómo pedirle código a la IA y que salga bien'
description: 'La diferencia entre "hazme un login" y un prompt que da código útil a la primera. Contexto, restricciones, ejemplos, pedir un plan antes del código y cómo iterar, con prompts reales de antes y después.'
date: 2026-12-12
series: ia
tags: [IA, Prompts, Productividad]
draft: false
---

Dos personas usan la misma IA. Una dice que "genera código malo". La otra dice que "le ahorra horas". Muchas veces la diferencia no está en la herramienta, sino en **cómo le piden las cosas**.

**Prompt engineering** suena a algo muy técnico, pero en el fondo es esto: **escribir instrucciones claras**, como se las darías a un compañero muy rápido que acaba de llegar al proyecto y no sabe nada de él.

## El problema: la IA no ve tu proyecto

Cuando escribes "hazme un formulario de login", la IA no sabe:

- Qué framework usas (¿React?, ¿Vue?, ¿HTML puro?).
- Cómo es tu API.
- Qué librerías tienes instaladas.
- Cómo validas los formularios en el resto del proyecto.
- Si usas TypeScript, Tailwind, CSS Modules...

Así que **adivina**. Y te da un código genérico que no encaja con nada.

## La estructura de un buen prompt

| Parte | Pregunta | Ejemplo |
| --- | --- | --- |
| **Contexto** | ¿Dónde estamos? | "Proyecto React 19 con Vite y TypeScript. Estilos con Tailwind." |
| **Tarea** | ¿Qué quieres? | "Crea un formulario de login." |
| **Requisitos** | ¿Qué tiene que cumplir? | "Email y contraseña, validación al enviar, mensaje de error de la API." |
| **Restricciones** | ¿Qué no quieres? | "Sin librerías de formularios. No uses `any`." |
| **Formato** | ¿Cómo quieres la respuesta? | "Solo el componente, y una lista de 3 casos para probarlo." |

## Antes y después

### Un componente

```text
❌ Hazme un formulario de login.
```

```text
✅ Proyecto React 19 + TypeScript + Tailwind.
Crea un componente LoginForm con:
- Campos email y contraseña, con <label> asociado a cada input.
- Validación al enviar: email con formato válido y contraseña de 8+ caracteres.
- Errores debajo de cada campo, anunciados a lectores de pantalla.
- Al enviar, llama a la función `login(email, password)` que recibe por props
  y devuelve una promesa. Mientras espera, deshabilita el botón y muestra "Entrando...".
- Si la promesa falla, muestra el mensaje del error encima del botón.
Sin librerías de formularios. Devuelve solo el componente.
```

El segundo prompt tarda un minuto más en escribirse y te ahorra diez de corregir.

### Un error

```text
❌ No me funciona, ¿por qué?
```

```text
✅ En Next.js 15 con App Router, este Server Component lanza
"Error: Event handlers cannot be passed to Client Component props".

(código del componente)

Entiendo que es por el onClick, pero no sé cómo separarlo.
Explícame por qué pasa y propón la forma más simple de arreglarlo.
```

Incluye siempre: **versión, error exacto, código y lo que ya entiendes**. Además, "explícame por qué" hace que aprendas en vez de solo copiar.

## Técnicas que funcionan

### 1. Dale ejemplos de tu código

La IA imita lo que ve. Si le pasas un componente existente, el nuevo seguirá el mismo estilo:

```text
Este es un componente de mi proyecto, ProductCard.tsx: (código)
Crea UserCard siguiendo exactamente el mismo estilo: misma estructura,
mismas clases de Tailwind para la tarjeta y el mismo patrón de props.
```

### 2. Pide un plan antes del código

Para tareas grandes, primero el plan:

```text
Quiero añadir un carrito de compras con persistencia en localStorage.
Antes de escribir código, dame un plan: qué archivos crearías,
qué responsabilidad tiene cada uno y qué casos límite ves.
```

Revisas el plan, corriges lo que no te convence y **luego** pides el código. Es mucho más fácil corregir un plan de diez líneas que 300 líneas de código.

### 3. Divide en pasos pequeños

"Haz una app de tareas completa" da resultados mediocres. Mejor: primero el componente de lista, luego añadir tareas, luego filtros, luego persistencia. Revisando cada paso.

### 4. Pide que pregunte

```text
Antes de responder, hazme las preguntas que necesites para entender bien el problema.
```

Muy útil cuando ni tú tienes claros todos los requisitos.

### 5. Pide alternativas y trade-offs

```text
Dame dos formas de manejar el estado global de este carrito
(Context vs Zustand), con ventajas y desventajas para un proyecto pequeño.
```

### 6. Úsala para revisar, no solo para escribir

```text
Revisa esta función como si fueras un senior en un code review.
Busca bugs, casos límite sin manejar y problemas de seguridad.
No la reescribas: lista los problemas por orden de importancia.
```

### 7. Itera en vez de empezar de cero

Si la respuesta está casi bien, corrige lo que falta:

```text
Bien, pero el botón queda habilitado si la petición falla. Arréglalo
y añade un test que lo compruebe.
```

## Instrucciones fijas del proyecto

Muchas herramientas permiten guardar instrucciones que se envían siempre (archivos como `CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md` o reglas del editor, según la herramienta). Pon ahí lo que repetirías en cada prompt:

```markdown
# Instrucciones del proyecto
- React 19 + TypeScript estricto. Nunca uses `any`.
- Estilos con Tailwind; no crees archivos CSS.
- Tests con Vitest y Testing Library, junto al componente (Button.test.tsx).
- Textos de la interfaz en español.
- Ejecuta `npm run lint` y `npm test` antes de dar algo por terminado.
```

## Lo que nunca debes poner en un prompt

- **Claves de API, contraseñas o tokens.**
- **Datos personales de clientes o usuarios.**
- **Código de tu empresa** si su política no lo permite. Pregunta antes qué herramientas están aprobadas.

## Errores comunes

- **Prompts de una línea** para tareas complejas.
- **No decir versiones**: la IA puede usar APIs antiguas.
- **Pedir todo de golpe** en vez de por pasos.
- **Aceptar la primera respuesta** sin revisarla ni probarla.
- **Pedir el código sin pedir la explicación** cuando estás aprendiendo.
- **Discutir con la IA** durante 20 mensajes: si se atasca, empieza una conversación nueva con un prompt mejor.

## Para profundizar

- En esta serie: **¿Qué es un LLM?**, **Cómo usar GitHub Copilot correctamente** y **Vibe coding vs ingeniería de software**.
- En este blog: **Claude Code: cómo programar con un agente de IA en tu terminal**.

En resumen: un buen prompt tiene **contexto, tarea, requisitos, restricciones y formato**. Pásale **ejemplos** de tu código, pide **un plan antes del código** en tareas grandes, trabaja **por pasos** e **itera**. Y trata la respuesta como el código de un compañero: **revísala antes de usarla**.
