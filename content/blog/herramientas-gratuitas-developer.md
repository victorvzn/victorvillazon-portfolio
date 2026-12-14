---
title: 'Herramientas gratuitas que todo developer debería conocer'
description: 'Una lista corta y útil, sin relleno: para probar APIs, diseñar, crear diagramas, publicar proyectos, bases de datos gratis, revisar accesibilidad y rendimiento, y aprender. Todas con plan gratuito.'
date: 2026-12-13
series: carrera
tags: [Carrera, Herramientas]
draft: false
---

Hay listas de "100 herramientas que debes conocer" que no sirven de nada. Esta es corta a propósito: herramientas **gratuitas** (o con un plan gratuito generoso) que de verdad se usan en el día a día, agrupadas por para qué sirven.

> Los planes gratuitos cambian con el tiempo. Revisa las condiciones actuales antes de montar algo importante encima.

## Para programar

| Herramienta | Para qué |
| --- | --- |
| **VS Code** | Editor de código. Lo explicamos en **VS Code para frontend** |
| **Git y GitHub** | Control de versiones y alojar tu código |
| **Node.js** | Ejecutar JavaScript fuera del navegador, usar npm |
| **Las DevTools del navegador** | Depurar, ver peticiones, medir rendimiento |
| **CodePen / StackBlitz** | Probar código en el navegador sin instalar nada y compartirlo |

## Para trabajar con APIs

| Herramienta | Para qué |
| --- | --- |
| **Bruno / Postman / Insomnia** | Hacer peticiones a una API, guardar colecciones y compartirlas con el equipo. Bruno guarda las colecciones como archivos en tu repositorio |
| **Thunder Client** / **REST Client** | Lo mismo, como extensión de VS Code |
| **curl** | Peticiones desde la terminal; viene instalado en casi todos los sistemas |
| **JSONPlaceholder**, **PokéAPI** | APIs públicas y gratuitas para practicar |
| **webhook.site** | Una URL temporal para ver qué te envía un webhook |

```bash
# Una petición rápida desde la terminal
curl https://pokeapi.co/api/v2/pokemon/pikachu
```

## Para diseñar y dibujar

| Herramienta | Para qué |
| --- | --- |
| **Figma** | Ver y crear diseños de interfaces; inspeccionar medidas y colores |
| **Excalidraw** | Diagramas rápidos con aspecto de dibujo a mano. Ideal para explicar ideas |
| **draw.io (diagrams.net)** | Diagramas más formales: arquitectura, flujos, bases de datos |
| **Mermaid** | Diagramas escritos como texto, que GitHub renderiza dentro de los archivos Markdown |

````markdown
```mermaid
flowchart LR
  Usuario --> Frontend --> API --> BaseDeDatos
```
````

## Para publicar tus proyectos

| Herramienta | Para qué |
| --- | --- |
| **Vercel** / **Netlify** | Publicar webs y apps de frontend (y funciones serverless) |
| **GitHub Pages** | Publicar webs estáticas desde un repositorio |
| **Render** / similares | Publicar un backend de Node o Python |

Lo explicamos paso a paso en **Publica tu web gratis: GitHub Pages, Netlify y Vercel**.

## Bases de datos gratis

| Herramienta | Para qué |
| --- | --- |
| **SQLite** | Base de datos en un archivo, sin servidor. Perfecta para aprender |
| **Turso** | SQLite en la nube, con plan gratuito |
| **Supabase** / **Neon** | PostgreSQL en la nube con plan gratuito |
| **DB Browser for SQLite** / **DBeaver** | Ver y editar bases de datos con interfaz gráfica |

## Para revisar calidad

| Herramienta | Para qué |
| --- | --- |
| **Lighthouse** (en las DevTools de Chrome) | Rendimiento, accesibilidad, SEO y buenas prácticas en un informe |
| **PageSpeed Insights** | Lo mismo, con datos de usuarios reales |
| **WAVE** / **axe DevTools** | Encontrar problemas de accesibilidad |
| **Validador del W3C** | Validar tu HTML |
| **WebAIM Contrast Checker** | Comprobar el contraste de colores |
| **Squoosh** | Comprimir y convertir imágenes a WebP o AVIF en el navegador |

## Para consultar y aprender

| Herramienta | Para qué |
| --- | --- |
| **MDN Web Docs** | La referencia de HTML, CSS y JavaScript. Tiene versión en español |
| **Can I use** | Saber si un navegador soporta una función de CSS o JavaScript |
| **regex101** | Probar y entender expresiones regulares |
| **Exercism** / **Frontend Mentor** | Ejercicios y proyectos para practicar, con feedback de la comunidad |
| **roadmap.sh** | Mapas de qué aprender para cada rol |

## Para organizarte

| Herramienta | Para qué |
| --- | --- |
| **GitHub Projects** / **Trello** | Tableros de tareas para tus proyectos |
| **Notion** / **Obsidian** | Tomar notas de lo que aprendes. Obsidian guarda archivos Markdown en tu ordenador |
| **Bitwarden** | Gestor de contraseñas gratuito. Usa uno: nunca guardes contraseñas en un archivo de texto |

## Para la terminal

| Herramienta | Para qué |
| --- | --- |
| **Windows Terminal** / **iTerm2** | Una terminal más cómoda que la que viene por defecto |
| **Oh My Posh** / **Starship** | Muestran la rama de Git y más información en la línea de la terminal |
| **nvm** / **fnm** | Tener varias versiones de Node.js y cambiar entre ellas |

## Cómo no volverte loco

- **No instales todo hoy.** Empieza por VS Code, Git, las DevTools y una herramienta de APIs. El resto, cuando lo necesites.
- **Domina pocas herramientas** en vez de conocer muchas por encima.
- **Usa lo que use tu equipo**, aunque prefieras otra cosa.

## Para profundizar

- En este blog: **VS Code para frontend**, **Las DevTools del navegador**, **La terminal para frontend** y **Publica tu web gratis**.

En resumen: con **VS Code, Git, las DevTools, un cliente de APIs (Bruno, Postman o Thunder Client), Figma, Excalidraw, Vercel y MDN** cubres casi todo lo que necesitas al empezar. El resto, añádelo **cuando lo necesites**, no antes.
