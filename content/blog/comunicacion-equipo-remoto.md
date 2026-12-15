---
title: 'Comunicación en equipos remotos: la daily, los mensajes y cómo avisar de un bloqueo'
description: 'En remoto, comunicar bien es la mitad del trabajo. Cómo dar una buena actualización en la daily, escribir mensajes que se entienden sin reunión, avisar de un bloqueo a tiempo y no desaparecer.'
date: 2026-12-15
series: carrera
tags: [Carrera, Habilidades blandas, Remoto]
draft: false
---

En una oficina, tu jefe ve que llevas toda la mañana peleándote con un bug. En remoto, **si no lo cuentas, no existe**. Puedes estar trabajando muchísimo y que el equipo piense que no avanzas, o estar bloqueado dos días sin que nadie lo sepa.

Por eso, en remoto, comunicar bien es casi tan importante como programar bien. La buena noticia: se aprende, y con unas pocas costumbres se nota muchísimo.

## La daily: 60 segundos bien usados

La **daily** (o *stand-up*) es una reunión corta, casi siempre diaria, donde cada persona cuenta cómo va. No es para resolver problemas: es para que todos sepan **en qué está cada uno y si alguien necesita ayuda**.

Usa siempre esta estructura:

1. **Qué hice ayer** (resultados, no actividades).
2. **Qué voy a hacer hoy.**
3. **Si tengo algún bloqueo.**

| ❌ Poco útil | ✅ Útil |
| --- | --- |
| "Ayer estuve con lo del formulario. Hoy sigo con lo mismo. Sin bloqueos." | "Ayer terminé la validación del formulario de registro y abrí el PR. Hoy arreglo los comentarios de la revisión y empiezo con el envío al backend. Bloqueo: necesito saber qué responde la API cuando el correo ya existe; ¿quién me lo puede confirmar?" |

La segunda versión dice **qué está terminado**, **qué sigue** y **qué necesitas y de quién**. En 20 segundos.

> Si algo necesita más de un minuto de conversación, di: **"Lo hablamos después de la daily"**, y quedad con las personas implicadas. Así no hacéis esperar a todo el equipo.

## Mensajes que se entienden sin reunión

En remoto, la mayoría de la comunicación es **asíncrona**: escribes un mensaje y la otra persona lo lee cuando puede. Un buen mensaje se entiende **sin tener que preguntarte nada**.

### No escribas solo "Hola"

```text
❌  Hola
    (10 minutos después)
    ¿Tienes un momento?
    (10 minutos después)
    Es sobre el login

✅  Hola, María. Una duda sobre el login: cuando la contraseña es incorrecta,
    ¿mostramos "Credenciales incorrectas" o diferenciamos si el correo no existe?
    Lo pregunto porque el diseño tiene un solo mensaje, pero el ticket menciona dos.
```

El primero obliga a la otra persona a interrumpir lo que hace solo para saber qué quieres. El segundo se puede responder en un minuto.

### La estructura de un buen mensaje

1. **Contexto**: de qué hablamos.
2. **La pregunta o la información**, concreta.
3. **Lo que ya sabes o probaste.**
4. **Qué necesitas y para cuándo**, si es urgente.

### Más costumbres que ayudan

- **Usa hilos** para responder, en vez de llenar el canal principal.
- **Escribe en canales públicos** del equipo siempre que puedas, no por privado: la respuesta le sirve a más gente.
- **Enlaza** el ticket, el PR o la línea de código en lugar de describirla.
- **Una captura o un vídeo corto** explican un bug mejor que tres párrafos.
- **Confirma que leíste** algo importante, aunque sea con un emoji ✅.

## Cómo avisar de un bloqueo (a tiempo)

Un **bloqueo** es cualquier cosa que te impide avanzar: falta información, un error que no entiendes, un permiso que no tienes, una tarea de otra persona de la que dependes.

La regla de oro: **avisa pronto**. Un bloqueo comunicado a las 10 de la mañana es un problema pequeño. El mismo bloqueo descubierto por tu jefe tres días después es un problema grande.

```text
Bloqueo en la tarea de pagos (TICKET-142):
la API de pruebas devuelve 403 al crear un pago, incluso con el token de ejemplo de la documentación.
Ya probé: regenerar el token y revisar que la cuenta esté en modo test.
¿Alguien tiene acceso al panel del proveedor para revisar los permisos?
Mientras tanto, avanzo con los mensajes de error del formulario.
```

Fíjate en la última línea: **qué haces mientras tanto**. Así nadie piensa que estás parado.

## Avisar de un retraso

Las estimaciones fallan. No pasa nada. Lo que sí pasa factura es avisarlo **el día de la entrega**.

```text
Aviso sobre el filtro de productos: pensaba terminarlo hoy, pero el endpoint
no permite filtrar por varias categorías a la vez y hay que cambiarlo en el backend.
Nueva estimación: el jueves.
Si es urgente, puedo entregar hoy el filtro con una sola categoría y añadir el resto después.
```

Un buen aviso de retraso tiene: **qué pasó**, **nueva fecha** y, si puedes, **una alternativa**.

## Hacer visible tu trabajo (sin presumir)

- Deja una **actualización corta al final del día** si el equipo lo usa.
- **Mueve tus tickets** en el tablero (Jira, Trello, Linear...) cuando cambien de estado.
- Cuando termines algo, **compártelo**: "Ya está en producción el nuevo buscador 🎉, cualquier cosa rara me avisáis".
- **Documenta** lo que descubriste para que el siguiente no tenga que descubrirlo.

## Reuniones por videollamada

- **Cámara encendida** cuando se pueda: ayuda mucho a la confianza, sobre todo al principio.
- **Micrófono en silencio** cuando no hablas.
- **Llega con lo que vas a decir pensado.**
- Al terminar, si se decidió algo, **déjalo por escrito** en el canal: "Resumen: vamos con la opción B, Luis se encarga del endpoint y yo del frontend".

## Errores comunes

- **Desaparecer** cuando algo se complica, esperando resolverlo antes de que nadie lo note.
- **Mensajes de solo "Hola"** o "¿Tienes un momento?".
- **Updates vagos** en la daily ("sigo con lo mismo").
- **Avisar de un retraso el mismo día de la entrega.**
- **Todo por privado**: el conocimiento se queda en conversaciones que nadie más ve.
- **Contestar a cualquier hora**: define tu horario. Comunicar bien no es estar disponible siempre.

## Para profundizar

- En este blog: **Cómo pedir ayuda (y cuándo)** y **Trabajar en remoto para empresas de fuera desde Latinoamérica**.

En resumen: en remoto, **lo que no comunicas no existe**. Da updates concretos en la daily (**hecho, siguiente, bloqueos**), escribe mensajes que se entiendan **sin reunión**, avisa de los bloqueos y retrasos **pronto y con alternativa**, y deja por escrito lo que se decide.
