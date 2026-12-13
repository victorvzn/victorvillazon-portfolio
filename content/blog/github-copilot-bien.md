---
title: 'Cómo usar GitHub Copilot (y otros asistentes del editor) sin dejar de aprender'
description: 'Autocompletado, chat y modo agente: qué hace cada uno, trucos para que las sugerencias sean buenas, cuándo aceptarlas y cuándo no, y cómo usarlo siendo junior sin que programe por ti.'
date: 2026-12-12
series: ia
tags: [IA, Herramientas, Productividad]
draft: false
---

**GitHub Copilot** es un asistente de IA que vive dentro de tu editor (VS Code, JetBrains y otros). Te sugiere código mientras escribes, responde preguntas sobre tu proyecto y, en su modo agente, puede hacer cambios en varios archivos. Hay otros parecidos (Cursor, Windsurf, Claude Code, Gemini Code Assist...), y casi todo lo que vas a leer aquí sirve para cualquiera de ellos.

La pregunta no es si usarlo: en muchas empresas ya es parte del día a día. La pregunta es **cómo usarlo para ir más rápido sin dejar de aprender**.

## Los tres modos

| Modo | Qué hace | Para qué es bueno |
| --- | --- | --- |
| **Autocompletado** | Te sugiere en gris la siguiente línea o bloque mientras escribes. Lo aceptas con `Tab` | Código repetitivo, patrones obvios, terminar lo que ya empezaste |
| **Chat** | Le preguntas en lenguaje natural, con tu código como contexto | Explicar código, encontrar bugs, generar tests, preguntar "¿cómo hago...?" |
| **Agente** | Le das una tarea y edita varios archivos, ejecuta comandos y revisa el resultado | Tareas medianas y bien definidas, que luego revisas |

## Autocompletado: dale pistas

El autocompletado mira **el archivo actual y los archivos abiertos**. Cuanto más contexto le des, mejores sugerencias:

### Nombres descriptivos

```js
// ❌ Sugerencia genérica
function calc(a, b) {

// ✅ Sabe exactamente qué quieres
function calcularTotalConDescuento(productos, porcentajeDescuento) {
```

### Un comentario antes de la función

```js
// Devuelve los productos con stock, ordenados por precio de menor a mayor
function productosDisponiblesOrdenados(productos) {
```

### Archivos relacionados abiertos

Si vas a escribir un test, ten abierto el archivo del componente. Si vas a crear un servicio, ten abierto otro servicio parecido: imitará su estilo.

### Cuándo aceptar

- ✅ Acepta cuando la sugerencia es **lo que ibas a escribir** y la entiendes de un vistazo.
- ⚠️ Léela despacio cuando es **larga** (más de 5-10 líneas).
- ❌ Rechaza (`Esc`) cuando **no la entiendes**, aunque parezca que funciona.

> Un truco: puedes aceptar **solo la siguiente palabra** de una sugerencia (en VS Code, `Ctrl/Cmd + →`). Útil cuando la primera parte está bien y el resto no.

## Chat: tu compañero de dudas

El chat es más útil de lo que parece. Algunos usos:

```text
Explícame qué hace esta función línea por línea.
¿Qué casos límite no está manejando este código?
Genera tests con Vitest para esta función, incluyendo los casos de error.
¿Por qué este useEffect se ejecuta dos veces?
Convierte este componente a TypeScript sin usar any.
```

Selecciona el código antes de preguntar, o menciona los archivos relevantes (en VS Code puedes adjuntarlos al chat), para que trabaje con **tu** código y no con un ejemplo inventado.

## Modo agente: delegar con supervisión

El agente puede hacer tareas enteras: "añade un filtro por categoría en la lista de productos, con su test". Va a leer archivos, editar varios y quizá ejecutar comandos.

Reglas para usarlo bien:

1. **Tareas pequeñas y bien definidas.** "Añade validación de email en el formulario de registro" funciona mejor que "mejora el registro".
2. **Trabaja en una rama** y con Git limpio. Así ves exactamente qué cambió con `git diff` y puedes deshacerlo todo.
3. **Revisa cada cambio** como revisarías el PR de un compañero.
4. **Ejecuta los tests** y prueba la funcionalidad tú.
5. **No aceptes comandos que no entiendes** (borrar archivos, instalar paquetes desconocidos, tocar la base de datos).

## Si estás aprendiendo: cuidado con la trampa

La IA puede hacer que **termines tareas sin aprender nada**. Y eso se nota en la primera entrevista técnica, o el día que el asistente no sabe resolver algo y tú tampoco.

Algunas reglas que ayudan:

- **Primero inténtalo tú**, aunque sea 15 minutos. Luego compara con lo que propone la IA.
- **Nunca aceptes código que no podrías explicar.** Si no lo entiendes, pregúntale "explícame esto" antes de aceptarlo.
- **Desactiva el autocompletado** cuando estés practicando fundamentos (ejercicios de lógica, pruebas técnicas). En VS Code se puede desactivar por lenguaje o temporalmente.
- **Úsalo como profesor**: "No me des la solución, dame una pista" es un prompt buenísimo.

## Seguridad y privacidad

- **No pegues secretos** (claves, tokens, contraseñas) en el chat.
- **Revisa la política de tu empresa**: qué herramientas están permitidas y con qué código.
- **El código sugerido puede ser inseguro**: consultas SQL concatenadas, `innerHTML` con datos del usuario, validaciones solo en el frontend. Revísalo con la misma lupa que cualquier código.
- **Revisa las dependencias que propone**: que existan, que estén mantenidas y que se llamen exactamente así (hay paquetes maliciosos con nombres parecidos a los populares).

## Errores comunes

- **Aceptar con `Tab` todo lo que aparece en gris.**
- **No darle contexto**: nombres genéricos, archivos relacionados cerrados.
- **Usar el agente en `main`** sin rama ni Git limpio.
- **Delegar tareas que no sabrías revisar.**
- **Dejar de practicar fundamentos** porque "la IA ya lo hace".

## Para profundizar

- En esta serie: **Prompt engineering para developers** y **Vibe coding vs ingeniería de software**.
- En este blog: **Claude Code: cómo programar con un agente de IA en tu terminal**.

En resumen: Copilot y similares tienen tres modos (**autocompletado, chat y agente**). Dale **contexto** con buenos nombres, comentarios y archivos abiertos; acepta solo lo que **entiendes**; usa el agente **en una rama y revisando cada cambio**; y si estás aprendiendo, úsalo como **profesor**, no como sustituto.
