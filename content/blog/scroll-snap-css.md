---
title: 'Scroll snap: un carrusel que encaja solo, sin JavaScript'
description: 'Con scroll-snap-type y scroll-snap-align el scroll se detiene exactamente en cada elemento. Cómo hacer un carrusel horizontal, una galería a pantalla completa y secciones que encajan, solo con CSS y con buena accesibilidad.'
date: 2026-12-24
series: css
tags: [CSS, Scroll, Componentes]
draft: false
---

Los carruseles de imágenes suelen hacerse con librerías de JavaScript de decenas de kilobytes. Pero hay una parte que CSS ya resuelve solo: que al deslizar, **el scroll se detenga exactamente en cada elemento**, en lugar de quedarse a medias entre dos fotos.

Se llama **scroll snap**, y funciona en todos los navegadores modernos, con el ratón, el teclado y, sobre todo, con el dedo en el móvil.

## Las dos propiedades clave

Necesitas una en el **contenedor** que hace scroll y otra en los **hijos**:

```css
.carrusel {
  overflow-x: auto;                 /* el contenedor hace scroll horizontal */
  scroll-snap-type: x mandatory;    /* y "encaja" en el eje x */
}

.carrusel > * {
  scroll-snap-align: start;         /* cada hijo encaja por su inicio */
}
```

### scroll-snap-type (en el contenedor)

- **El eje**: `x` (horizontal), `y` (vertical) o `both`.
- **La fuerza**:
  - `mandatory`: **siempre** termina encajado en un elemento.
  - `proximity`: encaja solo si el scroll termina **cerca** de un elemento. Más suave, mejor para contenidos largos.

### scroll-snap-align (en los hijos)

Dónde encaja cada elemento: `start` (su inicio con el inicio del contenedor), `center` o `end`.

## Ejemplo 1: un carrusel horizontal

```html playground=carrusel
<div class="carrusel" tabindex="0" aria-label="Productos destacados">
  <div class="slide">Polo</div>
  <div class="slide">Gorra</div>
  <div class="slide">Casaca</div>
  <div class="slide">Zapatillas</div>
  <div class="slide">Mochila</div>
</div>
```

```css playground=carrusel
body { font-family: system-ui, sans-serif; padding: 16px; }

.carrusel {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 16px;
  padding: 8px 16px 16px;
  overscroll-behavior-x: contain;
}

.slide {
  flex: 0 0 70%;
  scroll-snap-align: start;
  height: 180px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #fde68a;
  font-size: 1.5rem;
}

.slide:nth-child(even) { background: #c7d2fe; }
```

Algunos detalles:

- **`flex: 0 0 70%`**: cada slide ocupa el 70% del ancho, así se ve **un trozo del siguiente** y el usuario entiende que puede deslizar.
- **`scroll-padding-inline`**: deja un margen al encajar, para que el slide no quede pegado al borde.
- **`overscroll-behavior-x: contain`**: al llegar al final del carrusel, el scroll no "se escapa" a la página (ni activa el gesto de volver atrás en algunos navegadores móviles).
- **`tabindex="0"`**: permite enfocar el carrusel con el teclado y moverse con las flechas.

## Ejemplo 2: una galería de pantalla completa

Una imagen por "pantalla", que encaja centrada:

```html playground=galeria-snap
<div class="galeria">
  <figure>🌄<figcaption>Amanecer</figcaption></figure>
  <figure>🏔️<figcaption>Montañas</figcaption></figure>
  <figure>🌊<figcaption>Océano</figcaption></figure>
</div>
```

```css playground=galeria-snap
body { margin: 0; font-family: system-ui, sans-serif; }

.galeria {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}

.galeria figure {
  flex: 0 0 100%;
  margin: 0;
  height: 240px;
  scroll-snap-align: center;
  scroll-snap-stop: always;
  display: grid;
  place-content: center;
  font-size: 4rem;
  text-align: center;
  background: #1e1b4b;
  color: white;
}

.galeria figcaption { font-size: 1rem; margin-top: 8px; }
```

**`scroll-snap-stop: always`** evita que un deslizamiento rápido se salte varias imágenes: se detiene **en cada una**.

## Ejemplo 3: secciones verticales que encajan

El efecto de "una sección por pantalla" de muchas landings:

```html playground=secciones
<main class="secciones">
  <section>Sección 1</section>
  <section>Sección 2</section>
  <section>Sección 3</section>
</main>
```

```css playground=secciones
body { margin: 0; font-family: system-ui, sans-serif; }

.secciones {
  height: 100vh;
  overflow-y: auto;
  scroll-snap-type: y proximity;
}

.secciones section {
  height: 100vh;
  scroll-snap-align: start;
  display: grid;
  place-items: center;
  font-size: 2rem;
}

.secciones section:nth-child(1) { background: #fde68a; }
.secciones section:nth-child(2) { background: #c7d2fe; }
.secciones section:nth-child(3) { background: #bbf7d0; }
```

Aquí usamos **`proximity`** en vez de `mandatory`: si una sección tiene más contenido del que cabe en pantalla, con `mandatory` el usuario podría **no poder leer el final**, porque el scroll lo arrastraría siempre a la siguiente sección.

> Si el scroll snap está en la propia página (en `html`), usa `scroll-padding-top` con la altura de tu cabecera fija, para que las secciones no queden escondidas debajo de ella.

## ¿Y los botones de anterior y siguiente?

Scroll snap se encarga del **encaje**. Si quieres flechas, necesitas un poco de JavaScript, pero muy poco, porque el navegador hace el resto:

```js
const carrusel = document.querySelector('.carrusel')

document.querySelector('.siguiente').addEventListener('click', () => {
  carrusel.scrollBy({ left: carrusel.clientWidth * 0.7, behavior: 'smooth' })
})
```

Desplazas aproximadamente un slide, y el scroll snap se encarga de que termine **exactamente** encajado.

## Accesibilidad

- **Que se vea que hay más**: muestra un trozo del siguiente elemento o añade indicadores.
- **Que funcione con el teclado**: `tabindex="0"` en el contenedor (o que los slides tengan enlaces o botones enfocables).
- **Ponle nombre**: `aria-label` describe qué contiene el carrusel.
- **No uses `mandatory` en contenido que puede ser más alto que la pantalla.**
- **No pases slides automáticamente** sin un botón de pausa: es molesto y un problema de accesibilidad.

## Errores comunes

- **Poner `scroll-snap-type` en los hijos** en lugar de en el contenedor que hace scroll.
- **Olvidar el `overflow`**: si el contenedor no hace scroll, no hay nada que encajar.
- **`mandatory` en secciones con mucho contenido**: el usuario no puede leer el final.
- **Slides al 100% sin pista visual** de que se puede deslizar.
- **Instalar una librería de carrusel** cuando solo necesitabas que el scroll encajara.

## Para profundizar

- En esta serie: **Animaciones con el scroll solo con CSS: animation-timeline** y **Flexbox vs Grid**.
- En este blog: **IntersectionObserver: anima elementos al aparecer y carga contenido al hacer scroll** (por ejemplo, para marcar qué slide está visible).

En resumen: con **`scroll-snap-type`** en el contenedor y **`scroll-snap-align`** en los hijos, el scroll **encaja solo** en cada elemento. Usa **`mandatory`** para carruseles y galerías, **`proximity`** para secciones largas, **`scroll-snap-stop: always`** para no saltarse elementos y **`scroll-padding`** para dejar margen. Un carrusel táctil, fluido y accesible, sin librerías.
