---
title: 'Mini proyecto: una tarjeta de Navidad con nieve que cae (JavaScript puro)'
description: 'Una tarjeta navideña en el centro de la pantalla, con un gorro de Papá Noel en SVG y copos de nieve creados con JavaScript. Practica createElement, variables CSS, animaciones, matchMedia y, como extra, canvas con requestAnimationFrame.'
date: 2026-12-10
series: ejercicios
tags: [HTML, CSS, JavaScript, Proyectos, Animaciones]
draft: false
---

Diciembre es la excusa perfecta para un proyecto bonito y rápido: una **tarjeta de Navidad** grande en el centro de la pantalla, con un **gorro de Papá Noel** apoyado en la esquina y **nieve cayendo** por encima. Sin librerías: HTML, CSS y JavaScript puro.

Es el mismo efecto que tiene esta web en diciembre, y por el camino practicas cosas muy útiles:

- Crear muchos elementos con **`createElement`** y un **`DocumentFragment`**.
- Pasar datos de JavaScript a CSS con **variables CSS** (`style.setProperty`).
- Animaciones con **`@keyframes`** y cómo pausarlas.
- Respetar a quien prefiere **menos movimiento** con **`matchMedia`**.
- Como extra: animar con **`<canvas>`** y **`requestAnimationFrame`**.

Tiempo recomendado: **45 minutos**.

## Paso 1: el HTML

Tres piezas: el **contenedor de la nieve** (vacío, lo llenará JavaScript), la **tarjeta** con su mensaje y el **gorro**, que es un pequeño dibujo en SVG.

```html playground=navidad
<div class="nieve" aria-hidden="true"></div>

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

- **`aria-hidden="true"`** en la nieve y en el gorro: son decoración. Un lector de pantalla no tiene por qué anunciar 60 copos.
- **El SVG** dibuja el gorro con dos `path` (el cuerpo y una sombra), un `circle` (el pompón) y un `rect` con las esquinas redondeadas (el borde blanco). El `viewBox="0 0 34 30"` define un lienzo de 34 × 30 unidades; luego, con CSS, lo hacemos del tamaño que queramos sin que pierda calidad.
- **`aria-pressed`** en el botón indica si está "pulsado": lo actualizaremos desde JavaScript.

## Paso 2: la tarjeta en el centro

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

La clave para el centrado es **`display: grid` con `place-items: center`** en un contenedor que ocupa toda la pantalla (`min-height: 100vh`). Y para el gorro: la tarjeta tiene **`position: relative`**, así que el gorro, con **`position: absolute`**, se coloca respecto a la esquina de la tarjeta. Con valores negativos en `top` y `left` sobresale por fuera, y `rotate(-18deg)` lo inclina como si estuviera apoyado.

> Si todavía te cuesta `position`, tienes **position en CSS sin miedo: relative, absolute, fixed y sticky** en la serie CSS.

## Paso 3: el estilo de un copo

Cada copo será un `<span>` pequeño y redondo. Lo interesante: **cada copo es distinto** (tamaño, posición, velocidad...), pero no queremos escribir 60 reglas CSS. La solución son las **variables CSS**: la regla es una sola y cada copo trae sus propios valores, que pondrá JavaScript.

```css playground=navidad
.nieve {
  position: fixed;
  inset: 0;              /* ocupa toda la pantalla */
  overflow: hidden;
  pointer-events: none;  /* los clics "atraviesan" la nieve */
  z-index: 10;
}

.copo {
  position: absolute;
  top: -10px;
  left: var(--x);
  width: var(--tamano);
  height: var(--tamano);
  border-radius: 50%;
  background: white;
  opacity: var(--opacidad);
  box-shadow: 0 0 6px rgb(255 255 255 / 0.6);
  animation: caer var(--duracion) linear var(--retraso) infinite;
}

@keyframes caer {
  50% {
    transform: translate(calc(var(--deriva) * -0.5), 50vh);
  }
  to {
    transform: translate(var(--deriva), 105vh);
  }
}

/* Al pulsar el botón, todos los copos se congelan */
.nieve.pausada .copo {
  animation-play-state: paused;
}

/* Quien pide menos movimiento en su sistema, no ve nieve animada */
@media (prefers-reduced-motion: reduce) {
  .nieve {
    display: none;
  }
}
```

Cómo funciona la caída:

- El copo empieza justo encima de la pantalla (`top: -10px`).
- La animación **`caer`** lo mueve hacia abajo hasta `105vh` (un poco más que la altura de la pantalla, para que desaparezca por completo).
- A mitad de camino se desvía hacia un lado y al final hacia el otro, con **`--deriva`**: así no caen en línea recta, sino balanceándose.
- **`infinite`** hace que, al terminar, vuelva a empezar arriba.
- **`pointer-events: none`** es imprescindible: sin él, la capa de nieve taparía el botón y no podrías hacer clic.

## Paso 4: crear los copos con JavaScript

```js playground=navidad
const nieve = document.querySelector('.nieve')
const CANTIDAD = 60

// Un número al azar entre min y max
const aleatorio = (min, max) => min + Math.random() * (max - min)

function crearCopo() {
  const copo = document.createElement('span')
  copo.className = 'copo'

  const tamano = aleatorio(3, 8)      // en píxeles
  const duracion = aleatorio(8, 18)   // en segundos: unos caen más rápido que otros

  copo.style.setProperty('--x', `${aleatorio(0, 100)}%`)
  copo.style.setProperty('--tamano', `${tamano}px`)
  copo.style.setProperty('--opacidad', aleatorio(0.5, 1).toFixed(2))
  copo.style.setProperty('--duracion', `${duracion}s`)
  // Retraso NEGATIVO: el copo empieza "a mitad de su caída"
  copo.style.setProperty('--retraso', `-${aleatorio(0, duracion)}s`)
  copo.style.setProperty('--deriva', `${aleatorio(-60, 60)}px`)

  // Los copos más grandes, un poco borrosos: parecen más cerca
  if (tamano > 6.5) copo.style.filter = 'blur(1px)'

  return copo
}

// Se crean todos en un fragmento y se añaden al DOM de una sola vez
const fragmento = document.createDocumentFragment()
for (let i = 0; i < CANTIDAD; i++) {
  fragmento.append(crearCopo())
}
nieve.append(fragmento)
```

Tres ideas importantes:

1. **`style.setProperty('--x', ...)`** da valor a una **variable CSS** solo para ese elemento. La regla `.copo` de CSS usa `var(--x)`, así que cada copo cae desde un sitio distinto. JavaScript decide los valores; CSS se encarga de animar (y el navegador anima con CSS de forma muy eficiente).
2. **El retraso negativo** es el truco que hace que la nieve se vea natural desde el primer segundo. Con un retraso positivo, todos los copos empezarían arriba y durante unos segundos la pantalla estaría vacía. Con `-5s`, el copo arranca como si llevara 5 segundos cayendo, así que al cargar la página ya hay copos repartidos por toda la pantalla.
3. **`DocumentFragment`** es un contenedor temporal fuera de la página: añadimos los 60 copos ahí y luego los metemos en el DOM **de una sola vez**, en lugar de modificar la página 60 veces.

## Paso 5: el botón y el movimiento reducido

```js playground=navidad
const boton = document.querySelector('#boton-nieve')

boton.addEventListener('click', () => {
  // toggle añade la clase si no está y la quita si está; devuelve true si la añadió
  const pausada = nieve.classList.toggle('pausada')
  boton.textContent = pausada ? 'Reanudar la nieve' : 'Pausar la nieve'
  boton.setAttribute('aria-pressed', String(pausada))
})

// Si la persona prefiere menos movimiento, la nieve está oculta (ver el CSS):
// el botón no tiene sentido, así que también lo ocultamos
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)')
boton.hidden = menosMovimiento.matches
```

**`prefers-reduced-motion`** es una preferencia del sistema operativo (en Windows, "Efectos de animación"; en macOS, "Reducir movimiento"). Hay personas a las que el movimiento constante les marea o les distrae. Con **`window.matchMedia`** puedes leer desde JavaScript la misma *media query* que usas en CSS.

> ¿No ves la nieve en tu ordenador? Comprueba si tienes las animaciones desactivadas en el sistema. Para probar sin cambiarlo, abre las DevTools (`F12`), pulsa `Ctrl + Shift + P` (`Cmd + Shift + P` en Mac), escribe "reduced motion" y elige **Emulate CSS prefers-reduced-motion: no-preference**.

¡Y listo! Abre el resultado completo en el playground con el enlace de abajo.

## Extra: la misma nieve con canvas

La versión anterior crea **un elemento del DOM por copo**. Con 60 copos va de maravilla, pero si quisieras 1.000, la página empezaría a sufrir. Para muchísimas partículas se usa **`<canvas>`**: un lienzo en el que **dibujas con JavaScript** y que, para el navegador, es un único elemento.

```html playground=canvas
<canvas id="nieve" aria-hidden="true"></canvas>

<main class="escena">
  <section class="tarjeta">
    <h1>¡Feliz Navidad!</h1>
    <p>Esta vez, la nieve está dibujada en un canvas.</p>
  </section>
</main>
```

```css playground=canvas
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: system-ui, sans-serif;
  background: radial-gradient(circle at 50% 20%, #1e3a5f, #0b1120 70%);
}

#nieve {
  position: fixed;
  inset: 0;
  pointer-events: none;
}

.escena {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.tarjeta {
  max-width: 420px;
  padding: 32px;
  text-align: center;
  background: #fffaf0;
  border: 3px solid #fbbf24;
  border-radius: 24px;
}

.tarjeta h1 {
  margin: 0 0 12px;
  color: #b91c1c;
}
```

```js playground=canvas
const canvas = document.querySelector('#nieve')
const ctx = canvas.getContext('2d')
const CANTIDAD = 200
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function ajustarTamano() {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

// Un copo es solo un objeto con datos; no hay elementos en el DOM
function crearCopo(enCualquierAltura) {
  return {
    x: Math.random() * canvas.width,
    y: enCualquierAltura ? Math.random() * canvas.height : -10,
    radio: 1 + Math.random() * 3,
    velocidad: 0.5 + Math.random() * 1.5,
    angulo: Math.random() * Math.PI * 2
  }
}

ajustarTamano()
const copos = Array.from({ length: CANTIDAD }, () => crearCopo(true))

let anterior = performance.now()

function dibujar(ahora) {
  // Cuánto avanzar según el tiempo real que pasó (1 = un fotograma a 60 fps)
  const paso = Math.min((ahora - anterior) / 16.67, 3)
  anterior = ahora

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = 'rgb(255 255 255 / 0.85)'

  for (const copo of copos) {
    copo.y += copo.velocidad * paso
    copo.angulo += 0.01 * paso
    copo.x += Math.sin(copo.angulo) * 0.5 * paso   // balanceo a los lados

    // Si salió por abajo, vuelve a empezar arriba
    if (copo.y > canvas.height + 10) Object.assign(copo, crearCopo(false))

    ctx.beginPath()
    ctx.arc(copo.x, copo.y, copo.radio, 0, Math.PI * 2)
    ctx.fill()
  }

  // Con menos movimiento, se dibuja una sola vez: nieve quieta
  if (!menosMovimiento) requestAnimationFrame(dibujar)
}

window.addEventListener('resize', ajustarTamano)
dibujar(performance.now())
```

Lo nuevo aquí:

- **`canvas.getContext('2d')`** te da las herramientas para dibujar: `clearRect` borra, `arc` dibuja un círculo y `fill` lo rellena.
- **`requestAnimationFrame(dibujar)`** le pide al navegador que llame a `dibujar` justo antes de pintar el siguiente fotograma (normalmente, 60 veces por segundo). Es la forma correcta de animar con JavaScript, mucho mejor que `setInterval`: se sincroniza con la pantalla y **se pausa solo** cuando la pestaña no está visible.
- **`paso`** corrige la velocidad según el tiempo real entre fotogramas. Sin él, la nieve caería el doble de rápido en una pantalla de 120 Hz que en una de 60 Hz.
- **Con movimiento reducido**, en lugar de ocultar la nieve, la dibujamos una vez y la dejamos quieta: otra forma válida de respetar esa preferencia.

### ¿DOM o canvas?

| | Copos en el DOM + CSS | Canvas + requestAnimationFrame |
| --- | --- | --- |
| Dificultad | Más sencillo | Hay que dibujar y animar todo a mano |
| Cantidad de copos | Decenas | Cientos o miles |
| Quién anima | CSS (muy eficiente) | Tu JavaScript, en cada fotograma |
| Estilo de cada copo | Con CSS: sombras, blur, transiciones | Con las funciones de dibujo del canvas |
| Ideal para | Efectos decorativos ligeros | Partículas, juegos, visualizaciones |

## Retos para practicar

1. **Copos de verdad**: usa el carácter `❄` en lugar de círculos (pista: `copo.textContent = '❄'` y cambia `width`/`height` por `font-size`).
2. **Viento**: añade un botón "Viento" que, en la versión con canvas, sume una velocidad horizontal a todos los copos durante unos segundos.
3. **Solo en diciembre**: haz que la nieve aparezca solo si la fecha está entre el 1 de diciembre y el 6 de enero (pista: `new Date().getMonth()` devuelve `11` en diciembre y `0` en enero).
4. **Cuenta atrás**: muestra en la tarjeta cuántos días faltan para Navidad.
5. **Personalizada**: lee el nombre de la URL (`?para=Ana`) con `URLSearchParams` y muestra "¡Feliz Navidad, Ana!".

## Errores comunes

- **Olvidar `pointer-events: none`** en la capa de nieve: no se puede hacer clic en nada.
- **Retrasos positivos**: la pantalla se queda vacía al principio y luego empieza a nevar "de golpe".
- **Añadir los copos uno a uno** directamente al DOM dentro del bucle, en vez de usar un fragmento.
- **Animar con `setInterval`** en lugar de `requestAnimationFrame`.
- **No tener en cuenta `prefers-reduced-motion`**.
- **Demasiados copos en el DOM**: si necesitas cientos, pásate a canvas.

## Para profundizar

- En la serie CSS: **Animaciones con @keyframes: un loader, un skeleton y un botón que late** y **position en CSS sin miedo: relative, absolute, fixed y sticky**.
- En la serie JavaScript: **Crear y borrar elementos con JavaScript: createElement, append y remove** y **classList y dataset: cambia estilos y guarda datos en el HTML desde JavaScript**.

En resumen: centramos la **tarjeta** con **Grid** y colocamos el **gorro SVG** con `position: absolute` en su esquina. Para la nieve, **JavaScript crea los copos** y les da valores aleatorios con **variables CSS**, y **CSS los anima** con `@keyframes`, usando **retrasos negativos** para que nieve desde el primer segundo. Un botón la **pausa** con `animation-play-state`, respetamos **`prefers-reduced-motion`** y, para miles de copos, tienes la versión con **canvas y `requestAnimationFrame`**. ¡Feliz Navidad! 🎄
