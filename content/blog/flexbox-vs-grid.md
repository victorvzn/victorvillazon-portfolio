---
title: 'Flexbox vs Grid: cuándo usar cada uno (con una regla fácil de recordar)'
description: 'Flexbox para una dimensión, Grid para dos... y por qué esa regla no lo explica todo. Comparación práctica con los mismos ejemplos hechos de las dos formas, una tabla para decidir y cómo combinarlos en un layout real.'
date: 2026-12-13
series: css
tags: [CSS, Flexbox, Grid, Layout]
draft: false
---

Ya sabes usar Flexbox y Grid por separado. Pero cuando te sientas a maquetar algo, aparece la duda: **¿esto lo hago con Flexbox o con Grid?**

La respuesta corta que vas a oír en todas partes:

> **Flexbox** para una dimensión (una fila **o** una columna). **Grid** para dos dimensiones (filas **y** columnas a la vez).

Es un buen punto de partida, pero hay una forma todavía más útil de pensarlo. Vamos a verla con ejemplos.

> Si necesitas repasar cualquiera de los dos, tienes **Flexbox con 5 layouts reales** y **CSS Grid: 5 layouts reales que puedes copiar**.

## La diferencia de fondo: ¿quién manda?

- En **Flexbox**, manda **el contenido**. Los elementos ocupan lo que necesitan y Flexbox reparte el espacio que sobra. Tú decides **cómo se alinean y reparten**.
- En **Grid**, manda **el diseño**. Primero defines la cuadrícula (columnas y filas) y luego colocas los elementos en ella.

Por eso se dice que Flexbox trabaja **de dentro hacia fuera** (*content-first*) y Grid **de fuera hacia dentro** (*layout-first*).

## Ejemplo 1: una barra de navegación

Un logo a la izquierda y los enlaces a la derecha. Los enlaces miden lo que mide su texto.

```html playground=navbar
<nav class="navbar">
  <a href="#" class="logo">Pixel</a>
  <ul>
    <li><a href="#">Inicio</a></li>
    <li><a href="#">Productos</a></li>
    <li><a href="#">Contacto</a></li>
  </ul>
</nav>
```

```css playground=navbar
body { margin: 0; font-family: system-ui, sans-serif; }

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #1e1b4b;
}

.navbar ul {
  display: flex;
  gap: 20px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.navbar a { color: white; text-decoration: none; }
.logo { font-weight: bold; font-size: 1.25rem; }
```

**Ganador: Flexbox.** Es una sola fila y el tamaño depende del contenido. Con Grid se puede, pero no aporta nada.

## Ejemplo 2: una galería de tarjetas

Tarjetas en columnas que se ajustan solas al ancho de la pantalla, **todas alineadas**.

```html playground=galeria
<div class="galeria">
  <div class="tarjeta">1</div>
  <div class="tarjeta">2</div>
  <div class="tarjeta">3</div>
  <div class="tarjeta">4</div>
  <div class="tarjeta">5</div>
</div>
```

```css playground=galeria
body { font-family: system-ui, sans-serif; padding: 16px; }

.galeria {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
}

.tarjeta {
  background: #fde68a;
  border-radius: 8px;
  padding: 40px 0;
  text-align: center;
  font-size: 1.5rem;
}
```

**Ganador: Grid.** Con una sola línea (`repeat(auto-fill, minmax(160px, 1fr))`) tienes columnas responsive **sin media queries**, y la última fila respeta las columnas.

### ¿Y con Flexbox?

```css
.galeria {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.tarjeta {
  flex: 1 1 160px;
}
```

Parece que funciona... hasta que miras **la última fila**: la tarjeta 5 se estira para ocupar todo el ancho, porque en Flexbox **cada fila es independiente** y no sabe nada de las columnas de las filas de arriba. Es justo la diferencia entre una y dos dimensiones.

(A veces ese comportamiento es el que quieres: por ejemplo, una lista de etiquetas o *chips* de tamaños distintos que se van colocando como palabras en un texto. Ahí, Flexbox con `flex-wrap` es perfecto).

## Ejemplo 3: centrar algo

```css
/* Flexbox */
.contenedor {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Grid */
.contenedor {
  display: grid;
  place-items: center;
}
```

**Empate.** Los dos funcionan perfectamente. `place-items: center` de Grid es más corto; usa el que te resulte más natural.

## La tabla para decidir

| Situación | Usa |
| --- | --- |
| Elementos en una fila o columna que miden lo que mide su contenido (menú, botones, etiquetas) | **Flexbox** |
| Repartir el espacio sobrante entre elementos | **Flexbox** |
| Elementos de tamaños distintos que "fluyen" y saltan de línea | **Flexbox** con `flex-wrap` |
| Alinear cosas en filas **y** columnas a la vez | **Grid** |
| Galerías y listados de tarjetas alineadas | **Grid** |
| La estructura general de una página (cabecera, lateral, contenido, pie) | **Grid** |
| Elementos que se solapan o ocupan varias celdas | **Grid** |
| Centrar | Cualquiera |

## No compiten: se combinan

En un proyecto real usarás **los dos a la vez**. Lo habitual: **Grid para la estructura grande** y **Flexbox para los componentes de dentro**.

```html playground=combinados
<div class="pagina">
  <header class="cabecera">
    <strong>Pixel</strong>
    <button>Menú</button>
  </header>
  <aside class="lateral">Filtros</aside>
  <main class="contenido">
    <article class="producto">
      <span>Polo básico</span>
      <span class="precio">S/ 40</span>
    </article>
    <article class="producto">
      <span>Gorra</span>
      <span class="precio">S/ 25</span>
    </article>
  </main>
  <footer class="pie">© 2026</footer>
</div>
```

```css playground=combinados
body { margin: 0; font-family: system-ui, sans-serif; }

/* Grid: la estructura de la página */
.pagina {
  display: grid;
  grid-template-columns: 180px 1fr;
  grid-template-areas:
    "cabecera cabecera"
    "lateral  contenido"
    "pie      pie";
  gap: 12px;
  min-height: 100vh;
}

.cabecera { grid-area: cabecera; }
.lateral  { grid-area: lateral; }
.contenido { grid-area: contenido; }
.pie      { grid-area: pie; }

/* Flexbox: los componentes de dentro */
.cabecera {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #1e1b4b;
  color: white;
}

.producto {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  border-bottom: 1px solid #ddd;
}

.precio { font-weight: bold; }
.lateral, .pie { padding: 12px 16px; background: #f3f4f6; }

@media (max-width: 600px) {
  .pagina {
    grid-template-columns: 1fr;
    grid-template-areas: "cabecera" "contenido" "lateral" "pie";
  }
}
```

Fíjate en la *media query* del final: con `grid-template-areas` puedes **reordenar toda la página** para móvil cambiando solo unas líneas.

## Errores comunes

- **Hacer galerías con Flexbox** y luego pelearse con la última fila.
- **Usar Grid para una simple fila de botones**: funciona, pero es más complicado de lo necesario.
- **Usar márgenes para separar elementos** cuando los dos tienen `gap`.
- **Pensar que hay que elegir uno para todo el proyecto.** Se usan juntos.
- **Anidar diez contenedores flex** para simular una cuadrícula que Grid resuelve con una línea.

## Para profundizar

- En esta serie: **Flexbox con 5 layouts reales**, **CSS Grid: 5 layouts reales que puedes copiar**, **CSS subgrid** y **Maqueta una landing completa con Flexbox y Grid, paso a paso**.

En resumen: **Flexbox** trabaja en **una dimensión** y deja que **el contenido** mande: perfecto para menús, barras, botones y elementos que fluyen. **Grid** trabaja en **dos dimensiones** y deja que **el diseño** mande: perfecto para galerías y la estructura de la página. No compiten: usa **Grid para el esqueleto y Flexbox para los componentes**.
