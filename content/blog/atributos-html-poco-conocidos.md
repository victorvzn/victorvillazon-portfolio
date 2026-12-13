---
title: '10 atributos HTML poco conocidos que te ahorran JavaScript'
description: 'inert, inputmode, enterkeyhint, download, translate, spellcheck, contenteditable, list, hidden="until-found" y fetchpriority: atributos de HTML que resuelven problemas reales sin una línea de JavaScript, con ejemplos para probar.'
date: 2026-12-12
series: html
tags: [HTML, Accesibilidad, Buenas prácticas]
draft: false
---

HTML tiene muchos más atributos de los que solemos usar. Algunos resuelven en una palabra cosas que la gente programa con JavaScript, y otros mejoran mucho la experiencia en el móvil o la accesibilidad.

Aquí van diez que vale la pena conocer. (Otros igual de útiles, como `loading="lazy"`, `autocomplete` o los de validación de formularios, ya tienen su sitio en **Imágenes, video y audio en HTML** y **Formularios que se validan solos**).

## 1. inert: desactiva una zona entera

`inert` hace que un bloque y todo su contenido **no se pueda usar**: no se puede hacer clic, no recibe el foco con el teclado y los lectores de pantalla lo ignoran.

```html playground=inert
<section inert>
  <h2>Formulario bloqueado mientras se envía</h2>
  <input placeholder="No puedes escribir aquí">
  <button>Ni pulsar aquí</button>
</section>

<section>
  <h2>Esta zona sí funciona</h2>
  <input placeholder="Aquí sí">
</section>
```

Útil para bloquear el contenido de fondo mientras hay un panel lateral abierto, o un formulario mientras se envía. Antes había que recorrer los elementos y desactivarlos uno a uno.

> Ojo: `inert` no cambia el aspecto. Añade tú un estilo (por ejemplo, `[inert] { opacity: 0.5; }`) para que se note.

## 2. inputmode: el teclado correcto en el móvil

`type="number"` tiene comportamientos raros (flechitas, la rueda del ratón cambia el valor, acepta `e`). Para códigos, DNI o números de tarjeta, mejor un campo de texto con el **teclado numérico**:

```html playground=inputmode
<label>Código de verificación
  <input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6">
</label>

<label>Importe
  <input type="text" inputmode="decimal">
</label>
```

Valores útiles: `numeric` (solo números), `decimal` (números con separador decimal), `tel`, `email`, `url`, `search`.

## 3. enterkeyhint: qué dice la tecla Enter

En el teclado del móvil, la tecla Enter puede mostrar un texto más claro:

```html playground=enterkeyhint
<input type="search" enterkeyhint="search" placeholder="Buscar productos">
<input type="text" enterkeyhint="send" placeholder="Escribe un mensaje">
<input type="text" enterkeyhint="next" placeholder="Nombre">
```

Valores: `enter`, `done`, `go`, `next`, `previous`, `search`, `send`. Solo cambia la etiqueta de la tecla, no su comportamiento.

## 4. download: descargar en vez de abrir

```html playground=download
<a href="data:text/plain;charset=utf-8,Hola%20desde%20HTML" download="saludo.txt">
  Descargar saludo.txt
</a>
```

Con `download`, el enlace **descarga** el archivo en lugar de abrirlo en el navegador, y puedes proponer el **nombre** del archivo. Funciona con archivos de tu mismo dominio (y con URLs `data:` o `blob:`); para archivos de otros dominios, el navegador lo ignora por seguridad.

## 5. translate="no": que no traduzcan tu marca

Los traductores automáticos del navegador traducen todo lo que encuentran. Con `translate="no"` proteges lo que no debe cambiar:

```html playground=translate
<p>Bienvenido a <span translate="no">Pixel Store</span>, tu tienda de tecnología.</p>
<p>Ejecuta <code translate="no">npm install</code> para empezar.</p>
```

Muy útil para nombres de marcas, nombres propios y fragmentos de código.

## 6. spellcheck: activa o desactiva el corrector

```html playground=spellcheck
<textarea spellcheck="true" placeholder="Escribe tu reseña (con corrector)"></textarea>
<input spellcheck="false" placeholder="Usuario: sin subrayados rojos">
```

Desactívalo en campos donde el corrector molesta: nombres de usuario, códigos, correos, código fuente.

## 7. contenteditable: cualquier elemento, editable

```html playground=contenteditable
<p contenteditable="plaintext-only">Haz clic y edita este texto.</p>
```

Convierte cualquier elemento en editable. Con `plaintext-only` solo se permite texto, sin que al pegar se cuelen negritas o estilos de otra web. Es la base de muchos editores de texto (aunque construir un editor completo es bastante más complejo).

## 8. list y datalist: sugerencias sin librerías

```html playground=datalist
<label>Ciudad
  <input list="ciudades" placeholder="Empieza a escribir...">
</label>

<datalist id="ciudades">
  <option value="Lima">
  <option value="Arequipa">
  <option value="Cusco">
  <option value="Trujillo">
</datalist>
```

El atributo `list` conecta un input con un `<datalist>`: el navegador muestra **sugerencias** mientras escribes, pero el usuario puede escribir cualquier otro valor. Un autocompletado básico sin JavaScript.

## 9. hidden="until-found": oculto, pero se puede buscar

Con `hidden` normal, el contenido oculto **no aparece** al buscar con `Ctrl + F`. Con `hidden="until-found"`, el navegador **lo encuentra y lo muestra** automáticamente:

```html playground=until-found
<p>Busca la palabra "devoluciones" con Ctrl + F (o Cmd + F).</p>

<h2>Preguntas frecuentes</h2>
<div hidden="until-found">
  Las devoluciones se aceptan hasta 30 días después de la compra.
</div>
```

Ideal para acordeones y pestañas cuyo contenido oculto no debería quedar fuera de la búsqueda. El elemento `<details>` ya se comporta así en los navegadores compatibles.

> Comprueba la compatibilidad en [caniuse.com](https://caniuse.com/?search=until-found): no todos los navegadores lo soportan todavía. Donde no lo soportan, el contenido simplemente queda oculto como con `hidden`.

## 10. fetchpriority: lo importante primero

Le dice al navegador qué recursos son **más importantes** que otros:

```html
<!-- La imagen principal, la que se ve sin hacer scroll: cárgala cuanto antes -->
<img src="/images/hero.webp" alt="Zapatillas de la nueva colección" fetchpriority="high">

<!-- Una imagen del carrusel que no se ve al principio -->
<img src="/images/promo-3.webp" alt="Promoción" fetchpriority="low" loading="lazy">
```

Poner `fetchpriority="high"` en la imagen principal de la página puede mejorar el **LCP** (una de las Core Web Vitals). Úsalo con moderación: si todo es prioritario, nada lo es.

## Errores comunes

- **Usar `inert` sin ningún cambio visual**: el usuario no entiende por qué no puede hacer clic.
- **`type="number"` para códigos o teléfonos**: usa `type="text"` con `inputmode="numeric"`.
- **Confiar en `download` para archivos de otro dominio.**
- **`fetchpriority="high"` en todas las imágenes.**
- **Usar `contenteditable` para formularios normales**: para eso están `<input>` y `<textarea>`, que funcionan con formularios y validación.

## Para profundizar

- En este blog: **Formularios que se validan solos (sin JavaScript)**, **Popover: menús y avisos flotantes sin JavaScript**, **Un acordeón en 5 líneas con details y summary** y **Core Web Vitals**.
- [Referencia de atributos en MDN](https://developer.mozilla.org/es/docs/Web/HTML/Attributes)

En resumen: **`inert`** desactiva zonas enteras, **`inputmode`** y **`enterkeyhint`** mejoran el teclado del móvil, **`download`** descarga archivos, **`translate="no"`** protege tu marca, **`spellcheck`** controla el corrector, **`contenteditable`** hace editable cualquier cosa, **`list`** da sugerencias, **`hidden="until-found"`** oculta sin esconder de la búsqueda y **`fetchpriority`** prioriza lo importante. HTML sabe hacer mucho más de lo que parece.
