---
title: 'Git merge vs git rebase: qué hace cada uno y cuándo usarlo'
description: 'Dos formas de juntar ramas en Git con resultados distintos en el historial. Qué hace merge, qué hace rebase, la regla de oro para no romperle el trabajo a nadie y qué son squash y el rebase interactivo.'
date: 2026-12-12
series: carrera
tags: [Git, Herramientas]
draft: false
---

Estás trabajando en tu rama y, mientras tanto, tus compañeros han añadido commits a `main`. Necesitas traer esos cambios a tu rama. Hay dos formas de hacerlo:

```bash
git merge main
# o
git rebase main
```

Las dos dejan tu rama con los cambios de `main`, pero **el historial queda muy distinto**. Es una de las preguntas clásicas en entrevistas y de las dudas más comunes en tu primer trabajo.

> Si todavía no te manejas con ramas y pull requests, lee antes **Git en equipo: ramas, pull requests y conflictos paso a paso**.

## El punto de partida

Creaste tu rama `feature/buscador` desde `main`. Desde entonces, tú hiciste dos commits (C, D) y en `main` entraron otros dos (E, F):

```text
main:              A───B───E───F
                        \
feature/buscador:        C───D
```

## Merge: une las dos historias

```bash
git switch feature/buscador
git merge main
```

Git crea un **commit nuevo de merge** (M) que junta las dos líneas:

```text
main:              A───B───E───F
                        \       \
feature/buscador:        C───D───M
```

- ✅ **No reescribe nada**: tus commits C y D siguen siendo exactamente los mismos.
- ✅ **Es seguro** en ramas compartidas.
- ✅ El historial muestra **lo que pasó de verdad**: hubo trabajo en paralelo y se juntó.
- ❌ Si lo haces a menudo, el historial se llena de commits de merge y se vuelve difícil de leer.

## Rebase: rehace tus commits encima

```bash
git switch feature/buscador
git rebase main
```

Git **quita** tus commits, actualiza tu rama al último `main` y **vuelve a aplicar** tus cambios uno por uno encima:

```text
main:              A───B───E───F
                                \
feature/buscador:                C'───D'
```

- ✅ El historial queda **lineal**, como si hubieras empezado tu rama justo ahora.
- ✅ No hay commits de merge extra.
- ❌ **Reescribe la historia**: C' y D' son commits **nuevos** (con otro identificador), aunque contengan los mismos cambios.
- ❌ Si hay conflictos, puede que tengas que resolverlos **commit por commit**.

## La regla de oro del rebase

> **Nunca hagas rebase de una rama que otras personas ya están usando.**

Si alguien más tiene los commits C y D en su máquina y tú los reemplazas por C' y D', vuestras historias se separan y el siguiente `pull` será un lío de commits duplicados y conflictos.

En la práctica:

- **Rebase en tu propia rama**, mientras trabajas solo en ella: ✅ bien.
- **Rebase de `main`** o de una rama compartida: ❌ nunca.

Y si haces rebase de una rama que **ya habías subido**, tendrás que forzar el push. Usa la versión segura, que se niega a sobrescribir si alguien más subió algo mientras tanto:

```bash
git push --force-with-lease
```

## Resolver conflictos durante un rebase

Si hay un conflicto, Git se detiene en el commit problemático:

```bash
# 1. Arregla los archivos en conflicto (igual que en un merge)
# 2. Márcalos como resueltos
git add archivo-arreglado.js
# 3. Continúa con el siguiente commit
git rebase --continue

# ¿Te has liado? Vuelve a como estaba todo antes de empezar
git rebase --abort
```

`git rebase --abort` es tu botón de pánico: siempre puedes volver atrás.

## Squash: varios commits en uno

Al hacer merge de un pull request en GitHub, puedes elegir entre tres botones:

| Opción | Qué hace |
| --- | --- |
| **Create a merge commit** | Merge normal: entran todos tus commits más uno de merge |
| **Squash and merge** | Junta **todos los commits del PR en uno solo** y lo añade a `main` |
| **Rebase and merge** | Aplica tus commits uno a uno encima de `main`, sin commit de merge |

Muchos equipos usan **Squash and merge**: dentro del PR puedes hacer commits pequeños ("wip", "arreglo test"), y en `main` queda **un commit limpio por funcionalidad**. Usa la opción que diga tu equipo.

## Rebase interactivo: ordenar tus commits antes del PR

Antes de abrir un PR, puedes limpiar tus commits locales con:

```bash
git rebase -i main
```

Se abre un editor con la lista de tus commits y puedes, por ejemplo:

- `squash` (o `s`): juntar un commit con el anterior.
- `reword` (o `r`): cambiar el mensaje.
- `drop` (o `d`): eliminar un commit.

Es una herramienta potente, pero **no la necesitas al empezar**. Primero domina merge y rebase normales.

## Entonces, ¿cuál uso?

| Situación | Recomendación |
| --- | --- |
| Traer `main` a tu rama personal | **Rebase** (historial limpio) o **merge** (más sencillo). Lo que use tu equipo |
| Traer cambios a una rama que comparten varias personas | **Merge** |
| Unir tu PR a `main` | Lo que tenga configurado el repositorio (muchas veces, **squash**) |
| Estás empezando y tienes dudas | **Merge**: no puedes romper nada |

## Chuleta

```bash
git merge main                 # une main en tu rama con un commit de merge
git rebase main                # rehace tus commits encima de main
git rebase --continue          # sigue después de resolver un conflicto
git rebase --abort             # cancela el rebase y vuelve al estado anterior
git push --force-with-lease    # sube una rama reescrita (solo si es tuya)
git pull --rebase              # trae cambios del remoto haciendo rebase en vez de merge
```

## Errores comunes

- **Hacer rebase de `main`** o de una rama compartida.
- **Usar `git push --force`** en lugar de `--force-with-lease`.
- **Asustarse en mitad de un rebase** y empezar a probar comandos al azar. Respira y usa `git rebase --abort`.
- **Pensar que uno es "mejor"**: son herramientas para situaciones distintas.

## Para profundizar

- En este blog: **Git en equipo**, **Git cherry-pick** y **Cómo escribir buenos mensajes de commit y pull requests**.
- [Rebase en el libro oficial de Git](https://git-scm.com/book/es/v2/Ramificaciones-en-Git-Reorganizar-el-Trabajo-Realizado)

En resumen: **merge** junta dos historias con un commit nuevo y **no reescribe nada**; **rebase** rehace tus commits encima de otra rama y deja un historial **lineal**, pero **reescribe** la historia. Haz rebase solo en **tus propias ramas**, usa `--force-with-lease` si tienes que subirla, y ante la duda, **merge**.
