---
title: 'Mini proyecto: una tarjeta de Navidad con nieve que cae (JavaScript puro)'
description: 'Una tarjeta navideña en el centro de la pantalla, con un gorro de Papá Noel en SVG y nieve dibujada en un canvas. Practica canvas, requestAnimationFrame, animaciones que no dependen de los fps, pausar una animación y matchMedia.'
date: 2026-12-10
series: ejercicios
tags: [HTML, CSS, JavaScript, Proyectos, Canvas, Animaciones]
draft: false
---

Diciembre es la excusa perfecta para un proyecto bonito y rápido: una **tarjeta de Navidad** grande en el centro de la pantalla, con un **gorro de Papá Noel** apoyado en la esquina y **nieve cayendo** por toda la pantalla. Sin librerías: HTML, CSS y JavaScript puro.

La nieve la vamos a **dibujar en un `<canvas>`**, y por el camino practicas cosas muy útiles:

- Dibujar con la **API de canvas** (`getContext('2d')`, `arc`, `fill`).
- Guardar el estado de la animación en **arrays de objetos**.
- Animar con **`requestAnimationFrame`** a la misma velocidad en cualquier pantalla.
- **Pausar y reanudar** una animación con `cancelAnimationFrame`.
- Respetar a quien prefiere **menos movimiento** con **`matchMedia`**.

Tiempo recomendado: **45 minutos**.

## ¿Por qué canvas?

Un **`<canvas>`** es un lienzo en el que **dibujas con JavaScript**. Para el navegador es **un único elemento**, dibujes 10 copos o 1.000. Por eso es la herramienta habitual para partículas, juegos y visualizaciones: si creáramos un `<span>` por cada copo, con cientos de copos la página empezaría a sufrir.

La idea es la de los dibujos animados: **borrar y volver a dibujar** todo muchas veces por segundo, moviendo cada copo un poquito en cada fotograma.

## Paso 1: el HTML

Tres piezas: el **canvas** donde caerá la nieve, la **tarjeta** con su mensaje y el **gorro**, que es un pequeño dibujo en SVG.

```html playground=navidad
<canvas id="nieve" aria-hidden="true"></canvas>

<main class="escena">
  <section class="tarjeta">
    <svg class="gorro" viewBox="0 0 34 30" aria-hidden="true">
      <!-- Cuerpo del gorro, con la punta caída hacia la derecha -->
      <path d="M5 22 C7 10 15 3 25 4 C29 4.5 31 8 30.5 12 C28 10 26 10 25 12 C25.5 15 26.5 19 28 22 Z" fill="#dc2626" />
      <!-- Sombra de la punta -->
      <path d="M17 6 C22 4 27 4.5 30.5 12 C28 10 26 10 25 12 C23 9 20 7 17 6 Z" fill="#991b1b" opacity="0.55" />
      <!-- Pompón y borde blanco -->
      <circle cx="29.5" cy="13.5" r="3.4" fill="#f8fafc" />
      <rect x="2" y="20" width="29" height="7.5" rx="3.75" fill="#f8fafc" />
    </svg>

    <h1>¡Feliz Navidad!</h1>
    <p class="mensaje">
      Que el próximo año tu código compile a la primera,
      tus tests pasen en verde y tus deploys sean un viernes tranquilo.
    </p>
    <p class="firma">— Con cariño, tu equipo de desarrollo 🎄</p>

    <button type="button" id="boton-nieve" aria-pressed="false">Pausar la nieve</button>
  </section>
</main>
```

Algunos detalles:

- **`aria-hidden="true"`** en el canvas y en el gorro: son decoración. Un lector de pantalla no tiene nada útil que anunciar ahí.
- **El SVG** dibuja el gorro con dos `path` (el cuerpo y una sombra), un `circle` (el pompón) y un `rect` con las esquinas redondeadas (el borde blanco). El `viewBox="0 0 34 30"` define un lienzo de 34 × 30 unidades; luego, con CSS, lo hacemos del tamaño que queramos sin que pierda calidad.
- **`aria-pressed`** en el botón indica si está "pulsado": lo actualizaremos desde JavaScript.

## Paso 2: la tarjeta en el centro y el canvas detrás

```css playground=navidad
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: system-ui, sans-serif;
  color: #1f2937;
  /* Cielo de noche */
  background: radial-gradient(circle at 50% 20%, #1e3a5f, #0b1120 70%);
}

/* El canvas ocupa toda la pantalla, fijo, y no bloquea los clics */
#nieve {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 10;
}

/* Centra la tarjeta en la pantalla */
.escena {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 72px 24px 24px;
}

.tarjeta {
  position: relative; /* para colocar el gorro respecto a la tarjeta */
  width: 100%;
  max-width: 480px;
  padding: 48px 32px 32px;
  text-align: center;
  background: #fffaf0;
  border: 3px solid #fbbf24;
  border-radius: 24px;
  box-shadow:
    0 0 0 8px rgb(251 191 36 / 0.15),
    0 30px 60px rgb(0 0 0 / 0.5);
}

/* El gorro, apoyado en la esquina superior izquierda */
.gorro {
  position: absolute;
  top: -58px;
  left: -40px;
  width: 120px;
  transform: rotate(-18deg);
  filter: drop-shadow(0 6px 8px rgb(0 0 0 / 0.35));
}

.tarjeta h1 {
  margin: 0 0 16px;
  font-size: clamp(2rem, 7vw, 3rem);
  color: #b91c1c;
}

.mensaje {
  margin: 0 0 12px;
  font-size: 1.125rem;
  line-height: 1.6;
}

.firma {
  margin: 0 0 28px;
  color: #15803d;
  font-weight: 600;
}

#boton-nieve {
  font: inherit;
  padding: 10px 22px;
  border: none;
  border-radius: 999px;
  background: #15803d;
  color: white;
  cursor: pointer;
}

#boton-nieve:hover {
  background: #166534;
}

#boton-nieve:focus-visible {
  outline: 3px solid #fbbf24;
  outline-offset: 3px;
}
```

Tres claves:

- **El canvas**, con `position: fixed` e `inset: 0`, cubre toda la pantalla por encima de la tarjeta (`z-index: 10`), así que la nieve cae también sobre ella. Con **`pointer-events: none`**, los clics lo "atraviesan": sin esto, no podrías pulsar el botón.
- **El centrado**: `display: grid` con `place-items: center` en un contenedor que ocupa toda la pantalla (`min-height: 100vh`).
- **El gorro**: la tarjeta tiene `position: relative`, así que el gorro, con `position: absolute`, se coloca respecto a su esquina. Con valores negativos en `top` y `left` sobresale por fuera, y `rotate(-18deg)` lo inclina como si estuviera apoyado.

> Si todavía te cuesta `position`, tienes **position en CSS sin miedo: relative, absolute, fixed y sticky** en la serie CSS.

## Paso 3: preparar el canvas

```js playground=navidad
const canvas = document.querySelector('#nieve')
const ctx = canvas.getContext('2d') // el "pincel" para dibujar en 2D

// El canvas tiene dos tamaños: el de CSS (cuánto ocupa en la pantalla)
// y el de su dibujo interno (width y height). Tienen que coincidir.
function ajustarTamano() {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

ajustarTamano()
```

Esto es lo que más confunde al empezar con canvas: el CSS lo estira a toda la pantalla, pero su **dibujo interno** tiene por defecto solo 300 × 150 píxeles. Si no ajustas `width` y `height`, todo se ve borroso y deformado. Por eso le damos el mismo tamaño que la ventana.

## Paso 4: los copos son solo datos

En canvas no hay elementos que mover: un copo es **un objeto con sus datos** (dónde está, cuánto mide, a qué velocidad cae), y en cada fotograma lo dibujamos donde toque.

```js playground=navidad
const CANTIDAD = 150

// Un número al azar entre min y max
const aleatorio = (min, max) => min + Math.random() * (max - min)

// enCualquierAltura: al empezar, repartidos por toda la pantalla;
// al reciclarlos, desde justo encima del borde superior
function crearCopo(enCualquierAltura) {
  return {
    x: aleatorio(0, canvas.width),
    y: enCualquierAltura ? aleatorio(0, canvas.height) : -10,
    radio: aleatorio(1, 4),
    velocidad: aleatorio(0.5, 2),
    opacidad: aleatorio(0.5, 1),
    angulo: aleatorio(0, Math.PI * 2) // para el balanceo
  }
}

const copos = Array.from({ length: CANTIDAD }, () => crearCopo(true))
```

`Array.from({ length: 150 }, fn)` crea un array de 150 elementos llamando a `fn` para cada uno. Al empezar, los copos se reparten **por toda la altura** de la pantalla: así ya está nevando desde el primer segundo, en lugar de empezar con la pantalla vacía.

## Paso 5: dibujar, mover y repetir

```js playground=navidad
function dibujar() {
  ctx.clearRect(0, 0, canvas.width, canvas.height) // borra el fotograma anterior
  ctx.fillStyle = 'white'

  for (const copo of copos) {
    ctx.globalAlpha = copo.opacidad
    ctx.beginPath()
    ctx.arc(copo.x, copo.y, copo.radio, 0, Math.PI * 2) // un círculo completo
    ctx.fill()
  }

  ctx.globalAlpha = 1
}

function mover(paso) {
  for (const copo of copos) {
    copo.y += copo.velocidad * paso
    copo.angulo += 0.01 * paso
    copo.x += Math.sin(copo.angulo) * 0.5 * paso // balanceo de un lado a otro

    // Si salió por abajo, se recicla: vuelve a empezar arriba
    if (copo.y > canvas.height + 10) Object.assign(copo, crearCopo(false))
  }
}

let anterior = 0
let idAnimacion = null

function animar(ahora) {
  // Cuánto avanzar según el tiempo real que pasó (1 = un fotograma a 60 fps)
  const paso = Math.min((ahora - anterior) / 16.67, 3)
  anterior = ahora

  mover(paso)
  dibujar()
  idAnimacion = requestAnimationFrame(animar) // y otra vez en el siguiente fotograma
}

function iniciar() {
  anterior = performance.now()
  idAnimacion = requestAnimationFrame(animar)
}

function detener() {
  cancelAnimationFrame(idAnimacion)
  idAnimacion = null
}
```

Aquí está el corazón del proyecto:

- **`dibujar`** borra el canvas con `clearRect` y pinta cada copo como un círculo con `arc` y `fill`. `globalAlpha` controla la transparencia de lo que se dibuja a continuación.
- **`mover`** actualiza los datos de cada copo: baja según su velocidad y se balancea a los lados con `Math.sin`, que va y viene entre -1 y 1 a medida que crece el ángulo. Los copos que salen por abajo **se reciclan** con `Object.assign`, que copia los datos de un copo nuevo sobre el viejo: nunca creamos más de 150.
- **`requestAnimationFrame(animar)`** le pide al navegador que llame a `animar` justo antes de pintar el siguiente fotograma (normalmente, 60 veces por segundo). Es la forma correcta de animar con JavaScript, mucho mejor que `setInterval`: se sincroniza con la pantalla y **se pausa solo** cuando la pestaña no está visible.
- **`paso`** corrige la velocidad según el tiempo real entre fotogramas. `requestAnimationFrame` le pasa a `animar` la hora actual (`ahora`), y comparándola con la del fotograma anterior sabemos cuánto tiempo pasó. Sin esto, la nieve caería el doble de rápido en una pantalla de 120 Hz que en una de 60 Hz. El `Math.min(..., 3)` evita que, al volver a una pestaña después de un rato, los copos den un salto enorme.
- **`requestAnimationFrame` devuelve un id**, que guardamos en `idAnimacion`. Con ese id, `cancelAnimationFrame` detiene la animación: lo usaremos para el botón.

## Paso 6: el botón, el tamaño de la ventana y el movimiento reducido

```js playground=navidad
const boton = document.querySelector('#boton-nieve')

boton.addEventListener('click', () => {
  const estabaNevando = idAnimacion !== null

  if (estabaNevando) {
    detener()
  } else {
    iniciar()
  }

  boton.textContent = estabaNevando ? 'Reanudar la nieve' : 'Pausar la nieve'
  boton.setAttribute('aria-pressed', String(estabaNevando))
})

// Al cambiar el tamaño de la ventana, el canvas se ajusta y se borra:
// lo redibujamos para que la nieve no desaparezca si está en pausa
window.addEventListener('resize', () => {
  ajustarTamano()
  dibujar()
})

// Quien pide menos movimiento en su sistema ve la nieve quieta
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (menosMovimiento) {
  dibujar()           // un solo fotograma: nieve quieta
  boton.hidden = true // no hay nada que pausar
} else {
  iniciar()
}
```

- **Pausar** es tan simple como no pedir el siguiente fotograma: `detener()` cancela el que estaba pendiente y la nieve se queda congelada tal como estaba. **Reanudar** vuelve a llamar a `iniciar()`, que reinicia `anterior` para que el primer paso no cuente todo el tiempo que estuvo en pausa.
- **Cambiar `width` o `height` de un canvas lo borra** (y reinicia ajustes como `fillStyle`). Por eso, tras ajustar el tamaño, volvemos a dibujar, y por eso `dibujar()` pone `fillStyle` cada vez en lugar de una sola vez al principio.
- **`prefers-reduced-motion`** es una preferencia del sistema operativo (en Windows, "Efectos de animación"; en macOS, "Reducir movimiento"). Hay personas a las que el movimiento constante les marea o les distrae. Con **`window.matchMedia`** lees desde JavaScript la misma *media query* que usarías en CSS. En ese caso dibujamos la nieve **una sola vez**: se ve el ambiente navideño, pero quieto.

> ¿La nieve no se mueve en tu ordenador? Comprueba si tienes las animaciones desactivadas en el sistema. Para probar sin cambiarlo, abre las DevTools (`F12`), pulsa `Ctrl + Shift + P` (`Cmd + Shift + P` en Mac), escribe "reduced motion" y elige **Emulate CSS prefers-reduced-motion: no-preference**.

¡Y listo! Abre el resultado completo en el playground con el enlace de abajo.

## Retos para practicar

1. **Copos de verdad**: dibuja el carácter `❄` en lugar de círculos (pista: `ctx.font = '16px sans-serif'` y `ctx.fillText('❄', copo.x, copo.y)`).
2. **Viento**: añade un botón "Viento" que sume una velocidad horizontal a todos los copos durante unos segundos.
3. **Nieve que se acumula**: guarda cuánta nieve "cae" en cada zona del suelo y dibuja una capa blanca en la parte de abajo que vaya creciendo.
4. **Solo en diciembre**: haz que la nieve aparezca solo si la fecha está entre el 1 de diciembre y el 6 de enero (pista: `new Date().getMonth()` devuelve `11` en diciembre y `0` en enero).
5. **Personalizada**: lee el nombre de la URL (`?para=Ana`) con `URLSearchParams` y muestra "¡Feliz Navidad, Ana!".
6. **Pantallas nítidas**: en pantallas de alta densidad (móviles, Retina) los copos se ven un poco borrosos. Investiga `window.devicePixelRatio` y `ctx.scale` para dibujarlos nítidos.

## Errores comunes

- **No ajustar `width` y `height` del canvas**: el dibujo se ve borroso y estirado.
- **Olvidar `pointer-events: none`** en el canvas: no se puede hacer clic en nada de lo que hay debajo.
- **No borrar con `clearRect`** en cada fotograma: los copos dejan un rastro y la pantalla acaba blanca.
- **Animar con `setInterval`** en lugar de `requestAnimationFrame`.
- **Mover los copos una cantidad fija por fotograma**, sin tener en cuenta el tiempo: en pantallas de 120 Hz todo va el doble de rápido.
- **Llamar a `iniciar()` dos veces** sin detener antes: tendrías dos bucles a la vez y la nieve caería el doble de rápido. Por eso el botón comprueba `idAnimacion`.
- **No tener en cuenta `prefers-reduced-motion`**.

## Para profundizar

- En la serie CSS: **position en CSS sin miedo: relative, absolute, fixed y sticky** y **Animaciones con @keyframes: un loader, un skeleton y un botón que late**.
- En la serie JavaScript: **Arrays desde cero: listas que puedes leer, cambiar y recorrer** y **Objetos en JavaScript: agrupa datos con clave y valor**.

En resumen: centramos la **tarjeta** con **Grid**, colocamos el **gorro SVG** con `position: absolute` en su esquina y ponemos un **canvas fijo** encima de todo, sin bloquear los clics. Cada copo es **un objeto con datos**; en cada fotograma, **`mover`** los actualiza y **`dibujar`** borra y vuelve a pintar el canvas, en un bucle con **`requestAnimationFrame`** que va a la misma velocidad en cualquier pantalla gracias a **`paso`**. Con **`cancelAnimationFrame`** pausamos y, si la persona prefiere menos movimiento, dibujamos la nieve **quieta**. ¡Feliz Navidad! 🎄
