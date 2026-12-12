---
title: 'async y defer: cómo cargar JavaScript sin bloquear la página'
description: 'Dónde poner la etiqueta script y qué cambia con async, defer y type="module". Qué pasa cuando el navegador encuentra un script, en qué orden se ejecutan y cuál usar en cada caso, con un esquema visual.'
date: 2026-12-12
series: html
tags: [HTML, JavaScript, Rendimiento]
draft: false
---

Pones tu `<script src="app.js">` en el `<head>`, como el CSS, y al abrir la página la consola dice:

```text
Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')
```

Tu código busca un botón que **todavía no existe**. ¿Por qué? Porque el navegador **ejecutó el script antes de leer el resto del HTML**. Vamos a entender por qué pasa y cómo lo arreglan `defer` y `async`.

## Cómo lee el navegador una página

El navegador lee el HTML **de arriba abajo** y va construyendo la página (el **DOM**). Cuando encuentra un `<script>` normal:

1. **Se detiene**. Deja de leer el HTML.
2. **Descarga** el script (si es un archivo externo).
3. **Lo ejecuta**.
4. Solo entonces **sigue leyendo** el HTML.

Se dice que el script **bloquea el análisis** (*parser blocking*). Eso tiene dos consecuencias:

- **El script no ve el HTML que viene después**: de ahí el `null` del error.
- **La página tarda más en mostrarse**: mientras se descarga el script, el usuario ve una pantalla en blanco o a medias.

## La solución antigua: el script al final del body

```html
<body>
  <h1>Mi tienda</h1>
  <button id="comprar">Comprar</button>

  <script src="app.js"></script>
</body>
```

Funciona: cuando llega al script, todo el HTML ya está leído. Pero el navegador **no empieza a descargar** el script hasta el final, así que se pierde tiempo.

## defer: descarga ya, ejecuta al final

```html
<head>
  <script src="app.js" defer></script>
</head>
```

Con **`defer`**:

- El script se **descarga en paralelo** mientras el navegador sigue leyendo el HTML. No bloquea.
- Se **ejecuta cuando el HTML está completamente leído**, justo antes del evento `DOMContentLoaded`.
- Si hay varios scripts con `defer`, **se ejecutan en el orden en que aparecen** en el HTML.

Es lo mejor de los dos mundos: empieza a descargar pronto y se ejecuta cuando todo el DOM existe.

## async: descarga ya, ejecuta en cuanto llegue

```html
<script src="analytics.js" async></script>
```

Con **`async`**:

- El script se **descarga en paralelo**, sin bloquear.
- Se **ejecuta en cuanto termina de descargarse**, interrumpiendo la lectura del HTML en ese momento.
- **No hay orden garantizado**: si tienes dos scripts `async`, se ejecuta primero el que antes termine de descargar.

Perfecto para scripts **independientes**, que no dependen de otros ni del DOM: analíticas, publicidad, widgets de chat.

## El esquema

```text
HTML      ████████████████████████████████████████
                                                   
Normal    ████████░░░░░░░░░░▓▓▓▓▓▓████████████████  (el HTML se detiene)
                  descarga  ejecuta                 
                                                   
defer     ████████████████████████████████████████▓▓▓▓
                  ░░░░░░░░░░                  ejecuta al final
                                                   
async     ████████████████████▓▓▓▓████████████████
                  ░░░░░░░░░░ejecuta al llegar
```

`████` lectura del HTML · `░░░░` descarga del script · `▓▓▓▓` ejecución del script

## type="module": defer por defecto

```html
<script type="module" src="main.js"></script>
```

Los **módulos de JavaScript** (los que usan `import` y `export`) se comportan **como `defer` automáticamente**: se descargan en paralelo y se ejecutan cuando el HTML está listo, en orden. No hace falta escribir `defer`.

También puedes añadirles `async` si quieres que se ejecuten en cuanto lleguen.

> Si usas Vite, Next.js u otra herramienta moderna, normalmente ya generan los scripts con `type="module"` o `defer` por ti.

## Resumen: ¿cuál uso?

| Atributo | Descarga | Ejecución | Orden | Úsalo para |
| --- | --- | --- | --- | --- |
| *(ninguno)* | Bloquea el HTML | Inmediata | Sí | Casi nunca; solo si el script **debe** ejecutarse antes de que se pinte nada |
| **`defer`** | En paralelo | Cuando el HTML está listo | Sí | **Tu código** que usa el DOM. La opción por defecto |
| **`async`** | En paralelo | En cuanto llega | No | Scripts independientes: analíticas, anuncios, widgets |
| **`type="module"`** | En paralelo | Como `defer` | Sí | Código con `import`/`export` |

La regla práctica: **usa `defer` (o `type="module"`) para tu propio código** y pon el script en el `<head>`.

## Detalles que conviene saber

- **`defer` y `async` solo funcionan con scripts externos** (con `src`). En un `<script>` con el código escrito dentro, se ignoran (salvo `async` en los módulos).
- **`DOMContentLoaded`** se dispara cuando el HTML está leído y los scripts `defer` se han ejecutado. Si usas `defer`, ya no necesitas envolver tu código en `document.addEventListener('DOMContentLoaded', ...)`.
- **El CSS también puede retrasar los scripts**: un script normal espera a que el CSS anterior se cargue, por si necesita consultar estilos.

## Errores comunes

- **Script normal en el `<head>`** que busca elementos del DOM: `null`.
- **Usar `async` en scripts que dependen unos de otros** (por ejemplo, una librería y tu código que la usa): a veces tu código llega antes que la librería y falla "aleatoriamente".
- **Poner `defer` en un script sin `src`** y esperar que haga algo.
- **Mezclar `DOMContentLoaded` y scripts `async`**: un script `async` puede ejecutarse **después** de `DOMContentLoaded`, así que su listener nunca se dispararía.

## Para profundizar

- En este blog: **Anatomía de un documento HTML: tu primera página, línea por línea**, **Módulos en JavaScript: import y export** y **¿Qué pasa cuando escribes una URL y pulsas Enter?**.

En resumen: un `<script>` normal **detiene** la lectura del HTML mientras se descarga y ejecuta. Con **`defer`**, se descarga en paralelo y se ejecuta **al final y en orden**: es la mejor opción para tu código. Con **`async`**, se ejecuta **en cuanto llega**, sin orden: ideal para scripts independientes. Y los **`type="module"`** ya se comportan como `defer`.
