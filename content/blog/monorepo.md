---
title: 'Monorepo vs multirepo: qué es un monorepo y cuándo vale la pena'
description: 'Un monorepo guarda varios proyectos en un solo repositorio de Git. Ventajas, desventajas, cómo montar uno con npm workspaces y qué aportan herramientas como Turborepo o Nx.'
date: 2027-01-01
series: ingenieria
tags: [Ingeniería de software, Herramientas, Node.js]
draft: false
---

Tu empresa tiene una web en Next.js, una app de administración en React, una API en Express y una librería de componentes compartida. ¿Cada proyecto en su propio repositorio, o todos juntos en uno?

- **Multirepo** (o *polyrepo*): cada proyecto en **su propio repositorio**.
- **Monorepo**: **varios proyectos en un solo repositorio**.

Ojo: monorepo **no** es lo mismo que monolito. Un monolito es **una sola aplicación**; un monorepo puede contener muchas aplicaciones independientes que se despliegan por separado.

## Cómo se ve un monorepo

```text
mi-empresa/
├── apps/
│   ├── web/          ← la web pública (Next.js)
│   ├── admin/        ← panel de administración (React)
│   └── api/          ← la API (Express)
├── packages/
│   ├── ui/           ← componentes compartidos
│   ├── utils/        ← funciones compartidas (formatear precios, fechas...)
│   └── config/       ← configuración compartida (ESLint, TypeScript)
└── package.json
```

Lo habitual: `apps/` para lo que se despliega y `packages/` para lo que se comparte.

## Ventajas

- **Compartir código es trivial**: la web y el admin importan `@mi-empresa/ui` directamente, sin publicar paquetes en npm.
- **Cambios atómicos**: cambias un componente de `ui` y actualizas la web y el admin **en el mismo commit y el mismo pull request**. En multirepo serían tres PRs coordinados.
- **Una sola configuración**: mismas reglas de ESLint, misma versión de TypeScript, mismos scripts para todos.
- **Visibilidad**: ves todo el código de la empresa, buscas en todo a la vez y entiendes cómo encajan las piezas.
- **Refactors globales**: renombrar una función usada en cinco proyectos es un solo cambio.

## Desventajas

- **El repositorio crece mucho**: clonarlo y abrirlo puede ser lento.
- **CI más complejo**: no quieres ejecutar los tests de los diez proyectos si solo cambiaste uno. Necesitas herramientas que detecten **qué está afectado** por cada cambio.
- **Permisos**: es más difícil dar acceso solo a una parte del código.
- **Un cambio puede romper a otros**: si cambias `utils`, puedes romper proyectos que no conocías. (Aunque esto también es una ventaja: te enteras en el momento y no tres meses después).
- **Necesita disciplina y herramientas** cuando crece.

## Multirepo: cuándo encaja mejor

- Proyectos **realmente independientes** que no comparten código.
- Equipos muy separados, con tecnologías y ciclos de publicación distintos.
- Código que necesita **permisos distintos** (por ejemplo, proyectos de clientes diferentes).
- Proyectos open source que quieres publicar por separado.

## Montar un monorepo con npm workspaces

No necesitas herramientas especiales para empezar: **npm**, **pnpm** y **Yarn** traen soporte de *workspaces*.

`package.json` en la raíz:

```json
{
  "name": "mi-empresa",
  "private": true,
  "workspaces": ["apps/*", "packages/*"]
}
```

`packages/utils/package.json`:

```json
{
  "name": "@mi-empresa/utils",
  "version": "1.0.0",
  "type": "module",
  "exports": "./index.js"
}
```

`packages/utils/index.js`:

```js
export const formatearPrecio = (monto) => `S/ ${monto.toFixed(2)}`
```

`apps/web/package.json`:

```json
{
  "name": "web",
  "private": true,
  "dependencies": {
    "@mi-empresa/utils": "*"
  }
}
```

Ejecuta `npm install` **en la raíz** y npm enlaza el paquete local. Desde la web ya puedes hacer:

```js
import { formatearPrecio } from '@mi-empresa/utils'
```

Comandos útiles:

```bash
npm install                        # instala todo, en la raíz
npm run build --workspace=web      # ejecuta un script en un proyecto
npm run test --workspaces          # ejecuta "test" en todos los que lo tengan
npm install zod --workspace=api    # añade una dependencia a un proyecto
```

## Herramientas para monorepos grandes

Cuando el monorepo crece, aparecen dos necesidades: **no repetir trabajo** y **ejecutar solo lo afectado**. Para eso existen:

| Herramienta | Qué aporta |
| --- | --- |
| **Turborepo** | Ejecuta tareas (build, test, lint) en paralelo y en el orden correcto, y **cachea** los resultados: si nada cambió en un paquete, no lo vuelve a construir |
| **Nx** | Lo mismo y más: detecta qué proyectos se ven afectados por un cambio, generadores de código, gráficos de dependencias |
| **pnpm** | Un gestor de paquetes rápido y que ahorra disco, muy usado en monorepos |

Para empezar, **npm workspaces** (o pnpm) es suficiente. Añade Turborepo o Nx cuando los tiempos de build o de CI empiecen a doler.

## ¿Quién usa monorepos?

Empresas como Google, Meta y Microsoft guardan enormes cantidades de código en monorepos (con herramientas propias). Y muchos proyectos open source conocidos, como React, Babel o Next.js, también son monorepos.

Eso no significa que sea siempre mejor: significa que **a escala funciona si tienes las herramientas adecuadas**.

## Errores comunes

- **Confundir monorepo con monolito.**
- **Meter todo en un monorepo sin una estructura** clara (`apps/` y `packages/`).
- **Ejecutar todos los tests en cada cambio** cuando el monorepo es grande.
- **Dependencias circulares** entre paquetes (`ui` usa `utils` y `utils` usa `ui`).
- **Añadir Nx o Turborepo desde el primer día** en un monorepo de dos proyectos.

## Para profundizar

- En este blog: **npm y package.json explicados** y **CI/CD con GitHub Actions**.

En resumen: un **monorepo** guarda varios proyectos en **un solo repositorio**, lo que facilita **compartir código** y hacer **cambios atómicos** entre proyectos, a cambio de un CI más complejo y un repositorio más grande. Empieza con **npm o pnpm workspaces** y añade **Turborepo o Nx** cuando el tamaño lo justifique. Si tus proyectos no comparten nada, el **multirepo** sigue siendo perfectamente válido.
