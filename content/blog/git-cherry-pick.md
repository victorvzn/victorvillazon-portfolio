---
title: 'Git cherry-pick: copia un commit concreto a otra rama'
description: 'Cuando necesitas un solo commit de otra rama (un arreglo urgente, un cambio que hiciste en la rama equivocada), git cherry-pick lo copia sin traerte todo lo demás. Cómo usarlo, conflictos y cuándo no usarlo.'
date: 2026-12-12
series: carrera
tags: [Git, Herramientas]
draft: false
---

A veces no quieres juntar **toda** una rama con otra, sino **un solo commit**. Dos situaciones típicas:

- Arreglaste un bug en tu rama de trabajo, pero el arreglo **hace falta ya en producción**, y el resto de tu rama todavía no está listo.
- Hiciste un commit **en la rama equivocada** y quieres llevarlo a la correcta.

Para eso existe `git cherry-pick`: copia los cambios de un commit concreto y los aplica en la rama donde estás. El nombre viene de "elegir cerezas": escoges solo las que quieres.

## Cómo funciona

```text
feature/carrito:   A───B───C───D        (C es el arreglo que necesitas)
main:              A───E
```

```bash
git switch main
git cherry-pick <hash-de-C>
```

```text
feature/carrito:   A───B───C───D
main:              A───E───C'
```

`C'` es un commit **nuevo** en `main` con **los mismos cambios** que `C` (y el mismo mensaje), pero con otro identificador.

## Paso a paso

### 1. Encuentra el hash del commit

```bash
git log --oneline feature/carrito
```

```text
9f3c2a1 Añade cupones al carrito
4b7e8d0 Corrige el redondeo del total del carrito   ← este
1a2b3c4 Crea el componente del carrito
```

El **hash** es el código del principio. Con los primeros 7 caracteres basta.

### 2. Cámbiate a la rama de destino

```bash
git switch main
git pull
```

### 3. Copia el commit

```bash
git cherry-pick 4b7e8d0
```

Listo. Puedes comprobarlo con `git log --oneline`.

### Varios commits

```bash
git cherry-pick 4b7e8d0 9f3c2a1     # dos commits concretos
git cherry-pick 1a2b3c4^..9f3c2a1   # un rango, del primero al último incluidos
```

### Saber de dónde vino

Con `-x`, Git añade al mensaje una línea que indica el commit original:

```bash
git cherry-pick -x 4b7e8d0
```

```text
Corrige el redondeo del total del carrito

(cherry picked from commit 4b7e8d0...)
```

Muy útil en arreglos que se copian a ramas de versiones antiguas: luego se puede rastrear de dónde salió cada cambio.

## Si hay un conflicto

Si el commit toca líneas que en la rama de destino son distintas, Git se detiene:

```bash
# 1. Resuelve el conflicto en los archivos (como en un merge)
# 2. Márcalos como resueltos
git add archivo.js
# 3. Termina el cherry-pick
git cherry-pick --continue

# O cancélalo y vuelve a como estabas
git cherry-pick --abort
```

## Caso real: el commit en la rama equivocada

Hiciste un commit en `main` sin darte cuenta, y debería estar en tu rama de trabajo. **Todavía no lo has subido**:

```bash
git log --oneline -1                     # apunta el hash, por ejemplo a1b2c3d
git switch feature/formulario            # ve a la rama correcta
git cherry-pick a1b2c3d                  # copia el commit allí
git switch main
git reset --hard HEAD~1                  # quita el commit de main
```

> `git reset --hard` **borra** los cambios sin commit que tengas en esa rama. Úsalo solo si el commit no está subido y no tienes nada pendiente. Si ya lo subiste a `main`, no lo borres: usa `git revert` y pide ayuda al equipo.

## Cuándo no usar cherry-pick

Cherry-pick **duplica** cambios: el mismo cambio existe en dos commits distintos. Si lo usas mucho:

- El historial se llena de commits repetidos.
- Cuando más adelante hagas merge de las dos ramas, puedes tener **conflictos raros** con cambios que ya estaban.

Úsalo para **casos puntuales**: un arreglo urgente, un commit en la rama equivocada, llevar un parche a una versión antigua. Si te encuentras copiando muchos commits entre ramas, probablemente lo que necesitas es un **merge** o un **rebase**.

## Chuleta

```bash
git cherry-pick <hash>               # copia un commit a la rama actual
git cherry-pick <hash1> <hash2>      # varios commits
git cherry-pick -x <hash>            # anota de qué commit vino
git cherry-pick --continue           # sigue después de resolver un conflicto
git cherry-pick --abort              # cancela y vuelve al estado anterior
```

## Errores comunes

- **Hacer cherry-pick estando en la rama equivocada.** Comprueba con `git branch` antes.
- **Usarlo como sustituto habitual del merge.**
- **Olvidar hacer `git pull`** en la rama de destino antes de copiar.
- **Usar `git reset --hard`** sin estar seguro de que no pierdes nada.

## Para profundizar

- En este blog: **Git merge vs git rebase** y **Git en equipo**.
- [`git cherry-pick` en la documentación oficial](https://git-scm.com/docs/git-cherry-pick)

En resumen: `git cherry-pick <hash>` **copia un commit concreto** a la rama donde estás, sin traer el resto. Es perfecto para **arreglos urgentes** y commits **en la rama equivocada**, pero úsalo con moderación: para juntar ramas enteras, usa **merge** o **rebase**.
