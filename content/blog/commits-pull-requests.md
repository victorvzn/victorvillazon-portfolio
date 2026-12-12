---
title: 'Cómo escribir buenos mensajes de commit y pull requests'
description: 'Adiós a "cambios" y "fix final 2". Cómo escribir mensajes de commit claros, qué es Conventional Commits, cuándo hacer un commit y cómo escribir la descripción de un pull request que se revisa rápido.'
date: 2026-12-12
series: carrera
tags: [Git, Herramientas, Buenas prácticas]
draft: false
---

Abre el historial de casi cualquier proyecto personal y encontrarás algo así:

```text
a1b2c3d arreglos
e4f5g6h cambios
i7j8k9l ya funciona
m1n2o3p fix
q4r5s6t ahora sí final
```

Dentro de tres meses, cuando algo falle y quieras saber **cuándo y por qué** cambió, ese historial no te dirá nada. Y en una entrevista, si alguien abre tus repositorios, tampoco dará buena impresión.

Escribir buenos mensajes cuesta diez segundos más por commit. Vamos a ver cómo.

## Qué es un buen mensaje de commit

Un buen mensaje responde a **qué cambia** y, si no es obvio, **por qué**. No a **cómo**: el cómo ya está en el código.

### La primera línea

- **Corta**: unos 50 caracteres (como mucho 72). Es lo que se ve en `git log --oneline` y en GitHub.
- **En imperativo o en presente**, siempre igual. En español es habitual: "Añade filtro por precio" o "Añadir filtro por precio". En inglés, se usa el imperativo: *"Add price filter"*.
- **Sin punto final.**
- **Concreta**: que se entienda sin abrir el commit.

| ❌ | ✅ |
| --- | --- |
| `cambios` | `Añade filtro por precio en la lista de productos` |
| `fix` | `Corrige el total del carrito cuando hay descuento` |
| `actualizo cosas` | `Actualiza React a la versión 19` |
| `wip` | `Crea el componente del formulario de contacto (sin estilos)` |

### El cuerpo (cuando hace falta)

Si el cambio necesita explicación, deja **una línea en blanco** después del título y escribe el porqué:

```text
Corrige el total del carrito cuando hay descuento

El descuento se aplicaba antes de sumar el envío, así que los pedidos
con cupón y envío gratis mostraban un total menor del real.
Ahora se calcula primero el subtotal, luego el envío y al final el descuento.

Cierra #142
```

Para escribir un mensaje con cuerpo, usa `git commit` sin `-m`: se abrirá tu editor. O usa dos `-m`:

```bash
git commit -m "Corrige el total del carrito cuando hay descuento" -m "El descuento se aplicaba antes de sumar el envío..."
```

> `Cierra #142` (o *Closes #142*, *Fixes #142*) en un commit o en un PR hace que GitHub **cierre automáticamente** la issue 142 cuando el cambio llega a la rama principal.

## Conventional Commits

Muchos equipos usan una convención llamada **Conventional Commits**: el mensaje empieza con un **tipo** que dice qué clase de cambio es.

```text
tipo(ámbito opcional): descripción
```

| Tipo | Para qué |
| --- | --- |
| `feat` | Funcionalidad nueva |
| `fix` | Arreglo de un bug |
| `docs` | Documentación |
| `style` | Formato (espacios, comas), sin cambiar lógica |
| `refactor` | Reorganizar código sin cambiar el comportamiento |
| `test` | Añadir o arreglar tests |
| `chore` | Mantenimiento (dependencias, configuración) |
| `perf` | Mejora de rendimiento |

```text
feat(carrito): añade cupones de descuento
fix(login): muestra error cuando la contraseña está vacía
docs: explica cómo ejecutar el proyecto en Windows
chore: actualiza dependencias de desarrollo
```

Ventajas: el historial se lee de un vistazo, y hay herramientas que **generan el changelog** (la lista de cambios de cada versión) y deciden el número de versión automáticamente a partir de estos tipos.

No es obligatorio: **usa la convención de tu equipo**. Pero si no hay ninguna, esta es una buena opción.

## Cuándo hacer un commit

- **Un commit = un cambio con sentido.** "Añade validación del email" es un commit. "Añade validación, cambia colores y actualiza React" son tres.
- **Que el proyecto funcione** después de cada commit, en lo posible.
- **Haz commits a menudo**: es mucho más fácil escribir un buen mensaje para un cambio pequeño.
- **Revisa qué vas a commitear** antes: `git status` y `git diff --staged`. Así no se cuelan `console.log`, archivos `.env` ni cambios que no querías.

## La descripción del pull request

Un PR agrupa varios commits y es lo que tus compañeros van a revisar. Una buena descripción **ahorra preguntas** y hace que te lo revisen antes.

```markdown
## Qué hace
Añade cupones de descuento al carrito (PROJ-142).
El usuario escribe un código y, si es válido, se descuenta del total.

## Cómo probarlo
1. Añade un producto al carrito.
2. Escribe el cupón `PRUEBA10` → el total baja un 10%.
3. Escribe `NOEXISTE` → aparece "Cupón no válido".

## Capturas
(antes / después)

## Notas
- El cálculo se hace también en el servidor; el del frontend es solo visual.
- Pendiente para otro PR: limitar a un cupón por pedido.
```

Cuatro partes: **qué hace**, **cómo probarlo**, **capturas** si cambia algo visual, y **notas** para el revisor (decisiones, dudas, lo que queda pendiente).

### El título del PR

Igual que un commit: corto y concreto. Si el equipo usa Conventional Commits, también aquí: `feat(carrito): cupones de descuento`.

### PRs pequeños

Un PR de 100-300 líneas se revisa bien en un rato. Uno de 2.000 líneas se revisa mal o no se revisa. Si una tarea es grande, **divídela en varios PRs**.

## Arreglar el último mensaje

¿Te equivocaste en el mensaje del último commit y **todavía no lo has subido**?

```bash
git commit --amend -m "Corrige el total del carrito cuando hay descuento"
```

> Si **ya lo subiste**, no lo cambies: tendrías que forzar el push (`git push --force`) y podrías romperle el trabajo a otra persona. Déjalo como está; el siguiente commit irá mejor.

## Errores comunes

- **Mensajes vacíos de significado**: "cambios", "fix", "wip", "asdf".
- **Commits gigantes** con veinte cambios distintos.
- **Explicar el cómo** ("cambio el if por un ternario") en vez del qué y el porqué.
- **Subir archivos que no tocaba**: `.env`, `node_modules`, `.DS_Store`. Revisa antes con `git status`.
- **PRs sin descripción** o sin forma de probarlos.
- **Reescribir commits ya compartidos** con `--amend` y `--force`.

## Para profundizar

- En este blog: **Cómo nombrar ramas en Git**, **Git en equipo** y **Dar y recibir feedback en un code review**.
- [Conventional Commits (en español)](https://www.conventionalcommits.org/es/v1.0.0/)

En resumen: un buen commit tiene una **primera línea corta y concreta** sobre **qué cambia**, y un cuerpo con el **porqué** si hace falta. Haz **un commit por cambio con sentido**, considera **Conventional Commits** si tu equipo no tiene convención, y escribe PRs **pequeños** con **qué hace, cómo probarlo y capturas**.
