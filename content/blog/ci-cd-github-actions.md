---
title: 'CI/CD con GitHub Actions: tests y deploy automáticos en cada push'
description: 'Qué es la integración continua y el despliegue continuo, cómo se escribe un workflow de GitHub Actions paso a paso, cómo ejecutar los tests en cada pull request, usar secretos y desplegar automáticamente.'
date: 2026-12-18
series: devops
tags: [DevOps, GitHub Actions, CI/CD]
draft: false
---

Imagina que cada vez que alguien abre un pull request, **un robot** descarga el código, instala las dependencias, ejecuta el linter y los tests, y te dice con un ✅ o un ❌ si todo está bien. Y que cuando se fusiona a `main`, **el mismo robot** lo publica en producción.

Eso es **CI/CD**, y con **GitHub Actions** lo tienes gratis (dentro de unos límites generosos) en cualquier repositorio de GitHub.

## CI y CD en dos frases

- **CI** (*Continuous Integration*, integración continua): cada cambio que se sube se **verifica automáticamente** (build, lint, tests). Así los errores se detectan en minutos, no días después.
- **CD** (*Continuous Delivery / Deployment*, entrega o despliegue continuo): los cambios que pasan la verificación se **publican automáticamente** (o quedan listos para publicar con un clic).

El objetivo: que publicar sea **aburrido, frecuente y seguro**, en lugar de un evento estresante una vez al mes.

## El vocabulario de GitHub Actions

| Término | Qué es |
| --- | --- |
| **Workflow** | Un proceso automático, definido en un archivo YAML dentro de `.github/workflows/` |
| **Evento** (`on`) | Lo que dispara el workflow: un push, un pull request, una hora programada, un clic manual |
| **Job** | Un grupo de pasos que se ejecuta en una máquina. Varios jobs pueden ir en paralelo |
| **Runner** | La máquina virtual donde se ejecuta el job (Ubuntu, Windows o macOS) |
| **Step** | Cada paso del job: un comando (`run`) o una acción reutilizable (`uses`) |
| **Action** | Un paso empaquetado que alguien ya escribió, como `actions/checkout` o `actions/setup-node` |

## Tu primer workflow: tests en cada pull request

Crea el archivo `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Descargar el código
        uses: actions/checkout@v4

      - name: Instalar Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Instalar dependencias
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Tests
        run: npm test

      - name: Build
        run: npm run build
```

Súbelo a GitHub y, en el siguiente pull request, verás los resultados en la pestaña **Checks** y en la pestaña **Actions** del repositorio.

Algunos detalles:

- **`npm ci`** en lugar de `npm install`: instala exactamente lo que dice `package-lock.json`, más rápido y reproducible.
- **`cache: npm`** guarda las dependencias entre ejecuciones para que vaya más rápido.
- Si cualquier paso termina con error, **el job falla** y el PR muestra ❌.

> Revisa en la documentación de cada action cuál es su última versión mayor (`@v4`, `@v5`...) antes de copiar un workflow.

## Bloquear el merge si los tests fallan

En **Settings → Branches** (o *Rulesets*) del repositorio, crea una regla para `main` que exija que el check de CI pase antes de poder fusionar. Así nadie puede fusionar código que rompe los tests, ni por despiste.

## Probar en varias versiones a la vez

Con una **matriz**, el mismo job se ejecuta con distintas configuraciones en paralelo:

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [20, 22, 24]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - run: npm ci
      - run: npm test
```

Útil si publicas una librería que debe funcionar en varias versiones de Node.

## Secretos: nunca en el YAML

Para desplegar, normalmente necesitas un token o una clave. **Nunca** los escribas en el archivo del workflow. Guárdalos en **Settings → Secrets and variables → Actions** y úsalos así:

```yaml
- name: Desplegar
  run: npm run deploy
  env:
    DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
```

GitHub oculta el valor en los logs (aparece como `***`).

## CD: desplegar al fusionar en main

Un job que solo se ejecuta en `main` y **después** de que pasen los tests:

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test

  deploy:
    needs: test                          # espera a que "test" termine bien
    if: github.ref == 'refs/heads/main'  # solo en main, no en los PRs
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm run deploy
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
```

> Muchas plataformas (Vercel, Netlify, Render...) ya despliegan automáticamente al conectar tu repositorio, sin escribir ningún workflow. En esos casos, usa GitHub Actions para la parte de **CI** (tests y lint) y deja el despliegue a la plataforma.

## Otros eventos útiles

```yaml
on:
  workflow_dispatch:        # botón "Run workflow" para ejecutarlo a mano
  schedule:
    - cron: '0 13 * * *'    # todos los días a las 13:00 UTC
```

Los workflows programados sirven para tareas periódicas: revisar enlaces rotos, actualizar datos, publicar contenido programado... Este mismo blog publica sus borradores así.

## Errores comunes

- **Poner secretos en el YAML** o imprimirlos con `echo`.
- **Usar `npm install`** en vez de `npm ci`.
- **No proteger `main`**: el CI avisa, pero nadie está obligado a hacerle caso.
- **Tests lentos o inestables** (*flaky*): si fallan "a veces", el equipo deja de fiarse del CI. Arréglalos o elimínalos.
- **Desplegar sin `needs: test`**: publicar aunque los tests fallen.
- **Dar más permisos de los necesarios** al token del workflow. Puedes limitarlos con la clave `permissions`.

## Para profundizar

- En esta serie: **Staging vs producción** y **Docker desde cero**.
- En este blog: **Vitest desde cero** y **Cómo escribir buenos mensajes de commit y pull requests**.
- [Documentación de GitHub Actions](https://docs.github.com/actions)

En resumen: **CI** verifica automáticamente cada cambio y **CD** lo publica cuando pasa la verificación. Con **GitHub Actions** defines **workflows** en YAML (eventos, jobs y pasos), ejecutas **lint, tests y build** en cada pull request, guardas las claves en **secretos** y despliegas desde `main` solo si los tests pasan. Protege `main` para que el ❌ signifique algo.
