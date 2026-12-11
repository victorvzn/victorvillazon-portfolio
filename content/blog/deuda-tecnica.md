---
title: 'Deuda técnica: qué es, cómo se acumula y cómo explicársela a tu jefe'
description: 'Los atajos de hoy son los intereses de mañana. Qué es la deuda técnica, los tipos que existen, cómo detectarla en un proyecto, cómo priorizar pagarla y cómo convencer a alguien no técnico de que vale la pena.'
date: 2026-12-11
series: ingenieria
tags: [Ingeniería de software, Buenas prácticas]
draft: false
---

"Lo hacemos rápido ahora y lo arreglamos después." Esa frase, que se dice en todos los equipos, es el origen de la **deuda técnica**. Y como cualquier deuda, no es mala por sí misma: el problema es no saber que la tienes o no pagarla nunca.

## Qué es

La **deuda técnica** es el coste futuro de elegir hoy una solución rápida en lugar de una mejor. El término lo inventó Ward Cunningham comparándolo con una deuda financiera:

- **El préstamo**: entregas antes gracias al atajo.
- **Los intereses**: cada cambio futuro en esa zona del código cuesta más tiempo, porque hay que esquivar el atajo.
- **Pagar la deuda**: dedicar tiempo a hacerlo bien (refactorizar, añadir tests, actualizar).

Si no la pagas, los intereses se acumulan hasta que **cualquier cambio pequeño cuesta días** y nadie quiere tocar esa parte del código.

## No toda la deuda es mala

Igual que una hipoteca te permite comprar una casa, a veces endeudarse es la decisión correcta:

- Un **prototipo** para validar si una idea interesa a los usuarios.
- Llegar a una **fecha clave** (una feria, una campaña, un cliente importante).
- Un código que **se va a tirar** en unas semanas.

Lo importante es que sea **consciente** y que quede **apuntada**.

## Los tipos de deuda

Martin Fowler la clasifica en cuatro tipos, según si fue deliberada o no, y prudente o imprudente:

| | Imprudente | Prudente |
| --- | --- | --- |
| **Deliberada** | "No tenemos tiempo para tests." | "Lanzamos ya y lo ordenamos la semana que viene." |
| **Sin querer** | "¿Qué es eso de separar responsabilidades?" | "Ahora que lo terminamos, vemos cómo deberíamos haberlo hecho." |

La última es inevitable y hasta sana: **aprendes mientras construyes**, y el diseño que hoy ves claro no lo veías al empezar.

## Cómo se ve la deuda en el código

Señales de que hay deuda acumulada:

- **Código duplicado**: la misma lógica copiada en cinco sitios. Cambiarla exige acordarse de los cinco.
- **Funciones o componentes gigantes** que hacen de todo.
- **Sin tests**: nadie se atreve a cambiar nada por miedo a romperlo.
- **Dependencias desactualizadas**: una versión de React o de Node sin soporte, librerías con vulnerabilidades conocidas.
- **Comentarios `// TODO` y `// FIXME`** de hace dos años.
- **"No toques eso, que se rompe"**: zonas del proyecto que el equipo evita.
- **Arreglar un bug crea otro.**
- **Las estimaciones de cualquier cambio en esa zona se multiplican.**

## Cómo gestionarla

### 1. Hazla visible

La deuda que no se apunta no existe para nadie más que para quien la sufre. Crea **tickets de deuda técnica** en el gestor de tareas, con:

- **Qué** es el problema.
- **Qué coste tiene** hoy (tiempo perdido, bugs, riesgo).
- **Qué propones** y cuánto llevaría.

```text
DEUDA: El cálculo del total del carrito está duplicado en 4 componentes
Coste actual: cada cambio en precios o descuentos hay que hacerlo 4 veces;
los 3 últimos bugs de precios vinieron de olvidar uno de ellos.
Propuesta: extraer una función calcularTotal() con tests y usarla en los 4 sitios.
Estimación: 1 día.
```

### 2. Prioriza por dolor

No hace falta pagar toda la deuda. Prioriza la que está en **código que se cambia a menudo**: una parte fea que nadie toca casi no genera intereses; una parte fea que se toca cada semana, sí.

### 3. Págala poco a poco

Algunas estrategias habituales:

- **La regla del boy scout**: "deja el código un poco mejor de lo que lo encontraste". Si tocas una función para un cambio, mejora un nombre, añade un test.
- **Un porcentaje fijo** del tiempo de cada sprint (por ejemplo, 15-20%) para deuda técnica.
- **Junto con funcionalidades**: "para añadir los cupones, primero unificamos el cálculo del total".

Evita la tentación de "lo reescribimos todo desde cero": suele tardar mucho más de lo previsto y crea deuda nueva.

## Cómo explicársela a alguien no técnico

A tu jefe de producto no le interesa la "deuda técnica" en abstracto. Le interesa **el impacto**:

| ❌ Técnico | ✅ Impacto |
| --- | --- |
| "El código del carrito está muy acoplado y no tiene tests." | "Cada cambio en el carrito tarda el triple de lo normal y en los últimos dos meses causó 3 bugs en producción. Con 3 días de trabajo, los próximos cambios serán más rápidos y seguros." |
| "Hay que actualizar Node." | "La versión de Node que usamos dejó de recibir parches de seguridad. Cada mes que pasa, actualizar es más caro y el riesgo de un problema de seguridad crece." |

Y una analogía que casi siempre funciona: **"Es como no fregar los platos para cocinar más rápido. Funciona un día. Pero si lo haces todos los días, llega un momento en que no queda ningún plato limpio y cocinar cualquier cosa lleva el doble"**.

## Errores comunes

- **Negar que existe** y seguir añadiendo funcionalidades encima.
- **Querer pagarla toda de golpe** con una reescritura completa.
- **No apuntarla**: "ya me acordaré".
- **Hablar de ella en términos técnicos** con personas que deciden prioridades.
- **Culpar a quien la escribió**: casi siempre fue una decisión razonable con la información y el tiempo que había.

## Para profundizar

- En este blog: **Código limpio para juniors**, **Explicar decisiones técnicas a personas no técnicas** y **TDD: escribe el test primero**.
- [Technical Debt Quadrant, de Martin Fowler](https://martinfowler.com/bliki/TechnicalDebtQuadrant.html)

En resumen: la **deuda técnica** es el coste futuro de los atajos de hoy. A veces conviene endeudarse, pero **de forma consciente y apuntándolo**. Hazla **visible** con tickets, prioriza la que está en código que **se cambia a menudo**, págala **poco a poco** y explícala siempre en términos de **impacto**: tiempo, bugs y riesgo.
