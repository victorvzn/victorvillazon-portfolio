---
title: 'Cómo nombrar ramas en Git: prefijos, tickets y convenciones de equipo'
description: 'feature/login, fix/menu-movil, chore/actualizar-deps... Las convenciones para nombrar ramas que se usan en equipos reales, qué caracteres evitar, cómo incluir el ticket y cómo hacer que el equipo las cumpla.'
date: 2026-12-11
series: carrera
tags: [Git, Herramientas, Buenas prácticas]
draft: false
---

En **Git en equipo** vimos que cada tarea va en su propia rama, y que se suelen nombrar con un prefijo como `feature/` o `fix/`. Parece un detalle, pero cuando un repositorio tiene 40 ramas abiertas, la diferencia entre esto:

```text
nueva
prueba2
arreglo-ana
cambios-viernes
```

y esto:

```text
feature/PROJ-142-filtro-categorias
fix/PROJ-151-total-carrito-redondeo
chore/actualizar-react-19
docs/readme-instalacion-windows
```

es enorme. En el segundo caso sabes **qué tipo de cambio es, a qué tarea pertenece y de qué trata**, sin abrir nada.

## La estructura más común

```text
tipo/ticket-descripcion-corta
```

1. **Tipo**: qué clase de cambio es.
2. **Ticket** (opcional): el identificador de la tarea en Jira, Linear, GitHub Issues...
3. **Descripción**: dos a cinco palabras, en minúsculas y separadas por guiones.

## Los prefijos de tipo

| Prefijo | Para qué | Ejemplo |
| --- | --- | --- |
| `feature/` (o `feat/`) | Una funcionalidad nueva | `feature/modo-oscuro` |
| `fix/` (o `bugfix/`) | Arreglar un bug | `fix/menu-movil-no-cierra` |
| `hotfix/` | Arreglo **urgente** directo a producción | `hotfix/pago-tarjeta-falla` |
| `chore/` | Mantenimiento que no cambia funcionalidad | `chore/actualizar-dependencias` |
| `refactor/` | Reorganizar código sin cambiar lo que hace | `refactor/extraer-hook-carrito` |
| `docs/` | Documentación | `docs/guia-contribucion` |
| `test/` | Añadir o arreglar tests | `test/carrito-descuentos` |
| `release/` | Preparar una versión | `release/2.4.0` |

Fíjate en que coinciden con los tipos de **Conventional Commits** (`feat`, `fix`, `chore`, `docs`...), que veremos en el post de mensajes de commit. Usar los mismos en ramas y en commits hace que todo sea coherente.

> El prefijo con barra (`feature/`) tiene un bonus: muchas herramientas, como VS Code o GitKraken, **agrupan las ramas como si fueran carpetas**. Ves todas las `feature/` juntas.

## Incluir el ticket

Si tu equipo usa un gestor de tareas, pon el identificador en la rama:

```text
feature/PROJ-142-filtro-categorias
fix/123-total-carrito
```

Ventajas:

- **Trazabilidad**: desde la rama llegas a la tarea con toda la discusión, el diseño y los requisitos.
- **Integraciones automáticas**: Jira, Linear y GitHub detectan el identificador y **enlazan la rama y el PR a la tarea** solos. A veces incluso mueven la tarea a "En revisión" cuando abres el PR.

## La descripción

Corta, clara y que diga **qué cambia**:

| ❌ | ✅ | Por qué |
| --- | --- | --- |
| `feature/cambios` | `feature/filtro-por-precio` | "cambios" no dice nada |
| `fix/bug` | `fix/login-error-safari` | ¿qué bug? |
| `feature/implementar-el-nuevo-sistema-de-filtros-de-la-pagina-de-productos` | `feature/filtros-productos` | demasiado larga |
| `ana/prueba` | `feature/PROJ-88-buscador` | el nombre de la persona ya lo guarda Git |

## Reglas técnicas: qué caracteres usar

Git permite casi cualquier cosa, pero estas reglas te ahorran problemas:

- **Solo minúsculas**: en Windows y macOS, `Feature/Login` y `feature/login` pueden chocar porque el sistema de archivos no distingue mayúsculas.
- **Guiones para separar palabras**: `filtro-categorias`, no `filtro_categorias` ni `filtroCategorias` (lo importante es ser consistente, pero el guion es lo más habitual).
- **Sin espacios, tildes ni ñ**: `diseno-pagina`, no `diseño página`. Algunas herramientas y terminales lo llevan mal.
- **Sin caracteres especiales**: nada de `~`, `^`, `:`, `?`, `*`, `[` o `..` (Git los prohíbe o los usa para otra cosa).
- **No termines en `/` ni en `.lock`.**

```bash
# Crear una rama con un buen nombre
git switch -c feature/PROJ-142-filtro-categorias

# Renombrar la rama en la que estás si te equivocaste
git branch -m feature/PROJ-142-filtro-por-categoria
```

> Si ya habías subido la rama con el nombre antiguo, después de renombrarla súbela con el nombre nuevo (`git push -u origin feature/PROJ-142-filtro-por-categoria`) y borra la remota antigua (`git push origin --delete nombre-antiguo`). Si ya tenía un PR abierto, es más fácil dejar el nombre como estaba.

## Las ramas "fijas"

Además de las ramas de cada tarea, los repositorios tienen ramas que viven siempre:

- **`main`** (o `master` en proyectos antiguos): el código que está, o va a estar, en producción.
- **`develop`**: en algunos equipos, la rama donde se juntan las funcionalidades antes de pasar a `main`.
- **`staging`**: en algunos equipos, lo que está desplegado en el entorno de pruebas.

No trabajes nunca directamente en ellas: crea siempre tu rama desde la que te indique el equipo (normalmente `main` o `develop`).

## Cómo hacer que el equipo lo cumpla

Una convención solo sirve si todos la siguen:

1. **Escríbela** en el `README` o en un `CONTRIBUTING.md`, con ejemplos.
2. **Automatízala**: GitHub permite crear **reglas de repositorio** (*rulesets*) que restringen qué nombres de rama se pueden crear o subir, y también se puede comprobar con un *hook* de Git en el equipo de cada persona.
3. **Señálalo con amabilidad** en las revisiones mientras el equipo se acostumbra.

Y lo más importante: **si llegas a un equipo que ya tiene una convención, usa la suya**, aunque prefieras otra.

## Chuleta

```text
feature/PROJ-142-filtro-categorias   → funcionalidad nueva
fix/PROJ-151-redondeo-total          → bug
hotfix/pago-falla-produccion         → urgente en producción
chore/actualizar-react               → mantenimiento
refactor/separar-servicio-api        → reorganizar sin cambiar comportamiento
docs/instalacion-windows             → documentación
test/carrito-descuentos              → tests
```

## Errores comunes

- **Nombres genéricos** (`cambios`, `nueva`, `prueba`).
- **Mayúsculas, espacios o tildes.**
- **Ramas larguísimas** que parecen una frase.
- **Una rama para muchas cosas** ("arreglos-varios"). Una rama = una tarea.
- **Ignorar la convención del equipo** porque te gusta más la tuya.
- **Ramas que nunca se borran.** Después del merge, bórrala (GitHub tiene una opción para hacerlo automáticamente).

## Para profundizar

- En este blog: **Git en equipo: ramas, pull requests y conflictos paso a paso** y **Cómo escribir buenos mensajes de commit y pull requests**.
- [Reglas para nombres de referencias en Git (`git check-ref-format`)](https://git-scm.com/docs/git-check-ref-format)

En resumen: nombra tus ramas como **`tipo/ticket-descripcion-corta`**, con un prefijo (`feature/`, `fix/`, `chore/`...), el **identificador de la tarea** si lo hay y una descripción **corta en minúsculas con guiones**, sin tildes ni espacios. Y si el equipo ya tiene una convención, **sigue la del equipo**.
