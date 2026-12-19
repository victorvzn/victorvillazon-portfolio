---
title: 'Cómo leer y entender código ajeno (sin agobiarte)'
description: 'En tu primer trabajo vas a leer mucho más código del que escribes. Por dónde empezar en un proyecto grande, cómo seguir el camino de una funcionalidad, herramientas del editor y Git que ayudan y cómo tomar notas.'
date: 2026-12-19
series: carrera
tags: [Carrera, Habilidades blandas, Herramientas]
draft: false
---

Hasta ahora has escrito casi todo el código que has leído. En tu primer trabajo pasa al revés: te dan acceso a un proyecto con **cientos de archivos** escritos durante años por personas que quizá ya no están, y te piden "arreglar un bug en el checkout".

Abres la carpeta `src` y te entra el pánico. Es normal. **Nadie entiende un proyecto grande entero**, ni siquiera quien lleva años en él. La clave es saber **leer solo lo que necesitas**.

## Paso 1: la vista de pájaro

Antes de leer código, entiende la forma del proyecto (30 minutos como mucho):

1. **Lee el README.** Cómo se instala, cómo se ejecuta, qué hace.
2. **Mira `package.json`** (o el equivalente): qué framework usa, qué librerías, qué scripts hay. Ya sabes si es React, Vue, Express...
3. **Recorre las carpetas** sin abrir archivos: `components`, `pages`, `services`, `api`, `utils`, `tests`... Los nombres te dicen cómo está organizado.
4. **Ejecuta el proyecto** y úsalo como un usuario. Es mucho más fácil entender código de algo que has visto funcionar.

## Paso 2: sigue un camino concreto

No intentes entender "todo". Elige **una funcionalidad** y síguela de principio a fin. Por ejemplo, "qué pasa cuando hago clic en *Añadir al carrito*":

1. **Encuentra el punto de entrada.** Busca en todo el proyecto un texto que veas en pantalla: "Añadir al carrito". Te lleva al componente del botón.
2. **Sigue el evento.** ¿Qué función llama el `onClick`? Ve a esa función.
3. **Sigue los datos.** ¿Llama a una API? ¿Cambia un estado global? ¿Dónde se guarda el carrito?
4. **Llega hasta el final**: hasta la petición al servidor o hasta que se pinta el cambio en pantalla.

Cuando termines, habrás tocado una porción del proyecto que se repite en todas partes: cómo se llama a la API, cómo se maneja el estado, cómo se organizan los componentes. La segunda funcionalidad será mucho más rápida.

## Las herramientas que más ayudan

### En el editor (VS Code)

| Atajo | Qué hace |
| --- | --- |
| `Ctrl/Cmd + Shift + F` | Buscar un texto en **todo el proyecto** |
| `F12` | **Ir a la definición** de una función o variable |
| `Shift + F12` | Ver **todos los sitios donde se usa** |
| `Ctrl/Cmd + P` | Abrir un archivo por su nombre |
| `Alt + ←` | **Volver** a donde estabas antes de saltar |

Con `F12` y `Alt + ←` puedes "bucear" en el código y volver sin perderte.

### Con Git

- **`git log -p archivo.js`**: el historial de cambios de un archivo.
- **`git blame archivo.js`** (o la vista *Blame* en GitHub o en VS Code): quién cambió cada línea y en qué commit. No sirve para culpar a nadie: sirve para encontrar **el commit y el pull request** donde se explica **por qué** el código es así.

Cuando algo te parece absurdo, el PR original suele tener la explicación: "esto se hace así porque Safari tenía un bug".

### En el navegador

- **Pon un `debugger`** o un punto de interrupción en las DevTools, y ejecuta la funcionalidad. Verás los valores reales de las variables, paso a paso. A veces entiendes en 2 minutos lo que leyendo te costaba 20.
- **La pestaña Network** te dice qué peticiones hace cada pantalla y qué devuelven.

### Los tests

Si el proyecto tiene tests, **léelos**. Un buen test es documentación: te dice qué hace una función, con ejemplos de entradas y salidas.

## Toma notas

Mientras lees, apunta (en un archivo, en papel, donde quieras):

```text
Añadir al carrito
- Botón: components/product/AddToCartButton.jsx
- Llama a useCart().addItem (hooks/useCart.js)
- useCart guarda en Zustand y sincroniza con localStorage
- La API se llama desde services/cartService.js → POST /cart/items
- ⚠️ El precio se recalcula en el servidor, el del frontend es solo visual
- ❓ ¿Por qué hay dos funciones de formatear precio? (preguntar)
```

Esas notas son oro: te sirven a ti la próxima semana y, si las pasas a la documentación del proyecto, a la siguiente persona que llegue.

## Pregunta (bien) lo que no entiendas

Después de investigar, junta tus dudas y pregúntalas de una vez a alguien del equipo:

> "Estuve siguiendo el flujo del carrito. Entendí cómo va del botón a la API, pero no entiendo por qué hay dos funciones para formatear precios: `formatPrice` y `formatMoney`. ¿Hay alguna diferencia o es algo que quedó así?"

Muchas veces la respuesta es "quedó así". Y entonces acabas de encontrar una buena primera mejora para el proyecto.

## Resiste la tentación de reescribir

Cuando lees código ajeno, es muy fácil pensar "esto está fatal, yo lo haría de otra forma". A veces es verdad. Pero muchas veces **hay un motivo que todavía no conoces**: un caso raro, un bug de un navegador, un requisito del negocio.

Primero **entiende por qué** está así. Después, si sigue pareciendo mejorable, propónlo con calma.

## Errores comunes

- **Intentar entender todo el proyecto** antes de empezar la tarea.
- **Leer archivos en orden alfabético** en vez de seguir un camino concreto.
- **No ejecutar el proyecto** y leer el código "en frío".
- **No tomar notas** y tener que volver a investigar lo mismo.
- **Juzgar el código** antes de saber por qué es así.
- **Pasar días leyendo sin preguntar.**

## Para profundizar

- En este blog: **VS Code para frontend: configuración, extensiones y atajos**, **Las DevTools del navegador** y **Cómo pedir ayuda (y cuándo)**.

En resumen: empieza por la **vista de pájaro** (README, dependencias, carpetas, ejecutarlo), luego **sigue un solo camino** de principio a fin con **buscar, ir a la definición y el debugger**. Usa **Git blame** para entender el porqué, **toma notas** y pregunta lo que no entiendas. Nadie entiende un proyecto entero: se entiende por caminos.
