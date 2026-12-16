---
title: 'Cómo pedir ayuda como developer (y cuándo): la regla de los 30 minutos'
description: 'Preguntar demasiado pronto o demasiado tarde son dos errores típicos de quien empieza. Cuándo pedir ayuda, cómo preparar la pregunta para que te respondan rápido y cómo no depender siempre de los demás.'
date: 2026-12-16
series: carrera
tags: [Carrera, Habilidades blandas]
draft: false
---

En tu primer trabajo vas a atascarte mucho. Es normal y nadie espera lo contrario. Lo que marca la diferencia es **qué haces cuando te atascas**.

Hay dos errores típicos, y casi todo el mundo cae en uno de los dos:

- **Preguntar demasiado pronto**: a los dos minutos de ver el error, sin haberlo leído bien. Interrumpes a otros con cosas que podías resolver tú.
- **Preguntar demasiado tarde**: pasar un día entero (o tres) atascado por vergüenza. Pierdes tiempo, y el equipo descubre el problema cuando ya es tarde.

El segundo es el más común entre juniors, y el más caro.

## La regla de los 30 minutos

Una regla sencilla que usan muchos equipos:

> **Intenta resolverlo solo durante unos 30 minutos. Si en ese tiempo no avanzas nada, pregunta.**

Lo importante es **"no avanzas nada"**. Si cada diez minutos descubres algo nuevo, sigue. Si llevas media hora dando vueltas a lo mismo, para y pregunta.

El tiempo cambia según la situación:

| Situación | Pregunta... |
| --- | --- |
| Algo que solo sabe el equipo (una contraseña, cómo se despliega, por qué se hizo así) | **Enseguida**: no lo vas a encontrar en Google |
| Un error técnico normal | Tras **30-60 minutos** sin avanzar |
| Algo urgente (producción caída, una entrega hoy) | **Enseguida** |
| Una duda sobre qué hay que hacer (requisitos) | **Antes de empezar** a programar |

## Antes de preguntar: lo que deberías intentar

1. **Lee el error completo.** Entero, despacio. Muchas veces dice exactamente qué pasa y en qué línea.
2. **Busca el mensaje de error** en Google o en la documentación oficial.
3. **Reproduce el problema** en el caso más pequeño posible.
4. **Revisa qué cambiaste** desde la última vez que funcionó (`git diff` es tu amigo).
5. **Pregúntale a la IA**, pero para **entender**: "¿qué significa este error?", no "arréglame esto".
6. **Explícaselo a un patito de goma.** En serio: se llama *rubber duck debugging*. Explicar el problema en voz alta, paso a paso, hace que muchas veces encuentres la solución a mitad de la explicación.

## Cómo hacer una buena pregunta

Una buena pregunta tiene cuatro partes:

1. **Qué intentas hacer** (el objetivo).
2. **Qué esperabas que pasara y qué pasa en realidad.**
3. **Qué has probado ya.**
4. **El error exacto o el código**, como texto (no foto con el móvil) o con un enlace.

```text
❌  No me funciona el login, ¿me ayudas?

✅  Estoy conectando el formulario de login con la API (TICKET-88).
    Esperaba que con credenciales correctas devolviera 200, pero devuelve 401.
    Ya probé: el mismo usuario funciona desde Postman, y revisé que el body
    lleve email y password. Creo que puede ser la cabecera Content-Type,
    pero la estoy enviando como application/json.
    Este es el fetch: (enlace a la línea en el PR)
    ¿Me ayudas a revisarlo cuando puedas? No es urgente, sigo con otra parte mientras.
```

La segunda pregunta tiene tres ventajas:

- La otra persona puede responderte **en un par de minutos**.
- Demuestra que **lo intentaste**: nadie piensa que le estás pasando el trabajo.
- Muchas veces, **al escribirla, encuentras tú la solución**. Pasa más de lo que crees.

## Después de recibir ayuda

- **Entiende la solución**, no solo la copies. Pregunta "¿por qué pasaba eso?".
- **Apúntalo**: en tus notas o, mejor, en la documentación del equipo, para que el siguiente lo encuentre.
- **Da las gracias** y, si fue en un canal público, cuenta cómo se resolvió: "¡Era la cabecera! Gracias, Luis. Lo dejo apuntado en el README".
- **Si te vuelve a pasar**, intenta resolverlo solo primero. Repetir la misma pregunta tres veces sí da mala impresión.

## "Me da vergüenza preguntar"

Es lo más normal del mundo, sobre todo al principio. Piensa en esto:

- Para la persona senior, ayudarte **es parte de su trabajo**. Muchas lo disfrutan.
- Lo que molesta no es que preguntes: es que preguntes **sin haberlo intentado**, o que **no preguntes** y el problema aparezca tarde.
- Todas las personas senior que conoces se atascaron con las mismas cosas que tú.

Y una pregunta bien hecha, de las que vimos arriba, **suma puntos**: demuestra método, autonomía y respeto por el tiempo de los demás.

## Errores comunes

- **Pasar un día entero atascado** sin decir nada.
- **Preguntar sin haber leído el error.**
- **Escribir solo "no funciona"** sin contexto, sin código y sin el error.
- **Mandar una foto de la pantalla hecha con el móvil** en vez de copiar el texto.
- **Pedir que te lo resuelvan** en vez de pedir que te ayuden a entenderlo.
- **Preguntar siempre a la misma persona.** Usa el canal del equipo: quizá otra persona lo sabe y respondes antes.

## Para profundizar

- En este blog: **Los 5 errores de consola más comunes**, **Las DevTools del navegador** y **Comunicación en equipos remotos**.

En resumen: intenta resolverlo solo unos **30 minutos**; si no avanzas, **pregunta**. Prepara la pregunta con **objetivo, qué esperabas, qué pasa, qué probaste y el error exacto**. Pedir ayuda bien no es una debilidad: es una de las habilidades que más se valoran en un junior.
