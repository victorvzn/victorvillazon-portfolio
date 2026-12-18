---
title: 'Explicar decisiones técnicas a personas no técnicas'
description: 'Tu jefe de producto no necesita saber qué es un índice de base de datos, pero sí por qué la tarea tardará más. Cómo traducir lo técnico a impacto, usar analogías, presentar opciones y escribir un resumen que se entienda.'
date: 2026-12-18
series: carrera
tags: [Carrera, Habilidades blandas]
draft: false
---

En algún momento vas a tener que explicarle algo técnico a alguien que no programa: tu jefe de producto, una diseñadora, el cliente, alguien de ventas. Y lo que en tu cabeza es clarísimo ("hay que migrar el estado a Context porque hay prop drilling") a esa persona no le dice **absolutamente nada**.

Saber hacer esta traducción es una de las habilidades que más te hacen crecer. Y, curiosamente, también te ayuda en las entrevistas.

## La regla: habla de impacto, no de tecnología

A una persona no técnica no le importa **cómo** funciona algo, sino **qué significa para ella**: tiempo, dinero, usuarios, riesgo.

| ❌ Técnico | ✅ Impacto |
| --- | --- |
| "La consulta no tiene índice y hace un full scan de la tabla." | "La página de pedidos tarda 8 segundos en cargar. Con un cambio de medio día, bajaría a menos de 1." |
| "Hay que actualizar React porque la versión que usamos está deprecada." | "La versión que usamos ya no recibe arreglos de seguridad. Si no la actualizamos, cada mes es más arriesgado y más caro hacerlo." |
| "No hay tests y el código está muy acoplado." | "Cada vez que tocamos el carrito, se rompe algo en otra parte. Necesitamos una semana para ordenarlo, y después los cambios en esa zona serán más rápidos y seguros." |

Fíjate en el patrón: **qué pasa ahora → qué proponemos → qué ganamos**.

## Usa analogías

Una buena comparación con algo cotidiano vale más que tres explicaciones técnicas:

- **Deuda técnica**: "Es como no fregar los platos para cenar antes. Funciona un día, pero si lo haces todas las noches, llega un momento en que no puedes cocinar."
- **Caché**: "Es como tener en la mesa los documentos que usas a diario, en vez de ir al archivo cada vez."
- **Índice en una base de datos**: "Es el índice de un libro: sin él, hay que leer todas las páginas para encontrar algo."
- **API**: "Es el camarero de un restaurante: tú no entras a la cocina, le pides al camarero y él te trae el plato."
- **Tests automáticos**: "Es un checklist que el ordenador revisa solo cada vez que cambiamos algo, para avisarnos si rompimos otra cosa."

No hace falta que la analogía sea perfecta: hace falta que **se entienda la idea**.

## Presenta opciones, no problemas

Cuando algo no se puede hacer como se pidió, no digas solo "no se puede". Da **opciones con sus consecuencias** y deja que la otra persona decida:

> "Para el viernes tenemos tres opciones:
>
> 1. **Lanzar el buscador sin filtros**, y añadirlos la semana siguiente.
> 2. **Lanzar todo el lunes**, con filtros y probado.
> 3. **Lanzar todo el viernes sin tests.** Es posible, pero hay riesgo de que algo falle en producción el fin de semana.
>
> Yo recomendaría la 1: los usuarios ya tienen el buscador y no arriesgamos nada."

Esto hace dos cosas: la otra persona **entiende el trade-off** (lo que se gana y se pierde) y siente que **decide ella**, que es lo que corresponde, porque conoce las prioridades del negocio.

## Sé concreto con los números

"Va a tardar un poco más" no ayuda. "Dos días más" sí. Siempre que puedas:

- **Tiempo**: "medio día", "una semana".
- **Usuarios afectados**: "le pasa al 5% de los usuarios, los que usan Safari".
- **Rendimiento**: "de 8 a 1 segundo".
- **Riesgo**: "si falla, los usuarios no pueden pagar".

## Comprueba que se entendió

En lugar de "¿lo entiendes?" (que casi todo el mundo responde con un "sí"), pregunta algo que te confirme qué se entendió:

> "Para asegurarme de que me expliqué bien: ¿qué opción te parece mejor para el equipo de ventas?"

## Por escrito: el resumen de 5 líneas

Muchas veces la explicación será por correo o por Slack. Usa esta estructura:

```text
Resumen: el pago con tarjeta falla para algunos usuarios.
Impacto: ~3% de los pagos de ayer (unos 40 pedidos).
Causa: el proveedor cambió el formato de una respuesta sin avisar.
Solución: ya hay un arreglo en revisión; estará en producción hoy a las 16:00.
Siguiente paso: añadiremos una alerta para enterarnos antes si vuelve a pasar.
```

Cualquiera lo entiende en 20 segundos, y quien quiera más detalle técnico puede preguntar.

## Errores comunes

- **Usar jerga** (*refactor*, *endpoint*, *deploy*) sin explicarla.
- **Explicar cómo funciona** en lugar de **qué significa** para la otra persona.
- **Decir "no se puede"** sin ofrecer alternativas.
- **Dar demasiados detalles**: si quieren más, te los pedirán.
- **Ser condescendiente**: no saber de tecnología no es no saber. Esa persona sabe mucho de cosas que tú no.

## Para profundizar

- En este blog: **APIs, HTTP y JSON explicados con un restaurante** (un ejemplo de analogía en acción) y **Deuda técnica: qué es y cómo explicársela a tu jefe**.

En resumen: con personas no técnicas, habla de **impacto** (tiempo, usuarios, riesgo, dinero), apóyate en **analogías**, ofrece **opciones con sus consecuencias** en vez de problemas, usa **números concretos** y deja por escrito un **resumen corto**. Es una habilidad que se nota muchísimo y que muy pocos developers cuidan.
