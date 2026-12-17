---
title: 'Cómo estimar tareas cuando no tienes ni idea de cuánto vas a tardar'
description: '"¿Cuánto te va a llevar?" es una pregunta que asusta al principio. Cómo dividir una tarea, estimar en rangos, qué son los story points, por qué siempre tardamos más de lo previsto y cómo avisar cuando una estimación falla.'
date: 2026-12-17
series: carrera
tags: [Carrera, Habilidades blandas]
draft: false
---

Tu jefe te asigna una tarea y pregunta: **"¿Cuánto crees que te va a llevar?"**. Tú no tienes ni idea. Dices "un día" para quedar bien... y tardas cuatro.

Estimar es difícil para todo el mundo, incluidas las personas senior. La diferencia es que ellas tienen **un método** y mucha práctica. El método te lo cuento aquí; la práctica viene sola.

## Por qué siempre tardamos más

- **Solo pensamos en el camino feliz**: programar la funcionalidad. Olvidamos los tests, los casos de error, la revisión, los cambios que pidan, el despliegue...
- **No conocemos lo desconocido**: hasta que no te metes, no sabes que la API no devuelve lo que necesitas.
- **Las interrupciones**: reuniones, dudas de compañeros, un bug urgente.
- **Queremos quedar bien** y decimos un número optimista.

## Paso 1: entiende la tarea antes de estimar

No estimes una tarea que no entiendes. Antes, pregunta:

- ¿Qué tiene que pasar exactamente para que esté terminada?
- ¿Hay diseño? ¿La API ya existe?
- ¿Qué pasa en los casos de error?
- ¿Hay que hacerlo responsive, accesible, con tests?

Si no puedes saberlo todavía, dilo: **"Necesito una hora para investigar antes de darte una estimación"**. Es una respuesta perfectamente profesional.

## Paso 2: divídela en trozos pequeños

Es casi imposible estimar "hacer el carrito de compras". Es mucho más fácil estimar sus partes:

| Parte | Estimación |
| --- | --- |
| Componente del carrito (maquetación) | 3 h |
| Añadir y quitar productos (estado) | 3 h |
| Calcular total y descuentos | 2 h |
| Guardar el carrito en localStorage | 1 h |
| Estados vacío y de error | 1 h |
| Tests | 3 h |
| Revisión y correcciones del PR | 2 h |
| **Total** | **15 h ≈ 2 días** |

Si un trozo te parece de **más de un día**, divídelo otra vez. Los trozos pequeños se estiman mejor y además te sirven de lista de tareas.

> Fíjate en las dos últimas filas: **tests y revisión**. Son las que casi todo el mundo olvida al principio.

## Paso 3: da un rango, no un número

Un número exacto ("tardaré 6 horas") suena preciso, pero casi nunca lo es. Un **rango** es más honesto y más útil:

> "Entre dos y tres días. Si la API ya devuelve los descuentos, más cerca de dos; si hay que calcularlos en el frontend, tres."

Y explica **de qué depende**. Así, si algo cambia, todo el mundo entiende por qué.

## Paso 4: añade un margen

Una regla habitual al principio: **lo que calcules, multiplícalo por 1,5**. Con el tiempo, compara lo que estimaste con lo que tardaste de verdad y ajusta tu multiplicador. Ese registro es la mejor herramienta para estimar mejor.

```text
Tarea                       Estimé   Tardé
Filtro de productos         1 día    2 días   ← la API no filtraba por varias categorías
Formulario de contacto      4 h      5 h
Página de perfil            2 días   2 días
```

## Story points: estimar en tamaño, no en horas

Muchos equipos no estiman en horas, sino en **story points**: una medida de **tamaño relativo** (complejidad, trabajo e incertidumbre). Se suele usar una escala como la de Fibonacci: 1, 2, 3, 5, 8, 13.

- La idea: "esta tarea es **más o menos el doble** que aquella".
- No equivalen a horas, y cada equipo calibra los suyos.
- Si una tarea es un 13 o más, normalmente hay que **dividirla**.

Es habitual estimarlas en equipo con **planning poker**: cada persona elige una carta en secreto, se enseñan a la vez y, si hay mucha diferencia, se comenta. Suele salir información valiosa: "le puse 8 porque esa parte del código no tiene tests".

## Cuando la estimación falla

Va a pasar. Lo importante es **avisar en cuanto lo sepas**, no el día de la entrega:

```text
Actualización del carrito: voy más lento de lo previsto. Los descuentos
no vienen calculados de la API y hay que replicar la lógica en el frontend.
Nueva estimación: viernes en vez de miércoles.
Opción: puedo entregar el miércoles sin descuentos y añadirlos en otra tarea.
```

Tres partes: **qué pasó, nueva fecha, alternativa**. Así quien gestiona el proyecto puede decidir.

## Errores comunes

- **Estimar sin entender la tarea.**
- **Dar un número optimista para quedar bien.** Te pasará factura en una semana.
- **Olvidar tests, revisión y despliegue.**
- **Tareas enormes sin dividir.**
- **Callarte cuando vas tarde** y esperar a ver si lo recuperas.
- **Confundir estimación con compromiso**: una estimación es una previsión con lo que sabes hoy, no una promesa grabada en piedra. Explícalo si hace falta.

## Para profundizar

- En este blog: **Comunicación en equipos remotos** (cómo avisar de un retraso) y **Tus primeros 90 días como developer**.

En resumen: **entiende** la tarea, **divídela** en trozos de menos de un día, suma también **tests y revisión**, da un **rango** con sus condiciones y añade **margen**. Apunta cuánto tardas de verdad para mejorar y, cuando una estimación falle, **avisa pronto con una alternativa**.
