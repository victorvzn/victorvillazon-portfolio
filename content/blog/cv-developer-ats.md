---
title: 'Un CV de developer que pase los filtros (y que alguien quiera leer)'
description: 'Qué es un ATS, cómo estructurar tu CV de developer en una página, cómo escribir logros en lugar de tareas y qué hacer si no tienes experiencia. Con ejemplos de antes y después.'
date: 2026-12-24
series: carrera
tags: [Carrera, CV, Empleo]
draft: false
---

Envías CV a 50 ofertas y no te responde nadie. Muchas veces el problema no eres tú: es que **tu CV no llegó a leerlo una persona**. Antes lo filtró un programa, y luego alguien de RR. HH. le dedicó unos segundos.

En este post vas a aprender a escribir un CV que pase esos dos filtros.

## El primer filtro: el ATS

Un **ATS** (*Applicant Tracking System*, sistema de seguimiento de candidatos) es el programa que usan muchas empresas para recibir y ordenar CV. Lee tu CV como texto y lo compara con la oferta.

Para que el ATS lo lea bien:

- **Formato simple**: una columna, títulos claros (Experiencia, Proyectos, Educación, Habilidades).
- **Exporta a PDF desde un editor de texto** (Google Docs, Word). Evita CV hechos como imagen: el ATS no puede leer el texto.
- **Nada de tablas complejas, iconos para las habilidades o barras de nivel** ("JavaScript ●●●●○"). El ATS no las entiende y a las personas no les dicen nada.
- **Usa las palabras de la oferta.** Si piden "React" y "TypeScript", que aparezcan escritas así (si de verdad las usas).

## El segundo filtro: 10 segundos de una persona

Quien revisa CV mira por encima, buscando tres cosas: **qué sabes hacer**, **qué has construido** y **si encaja con el puesto**. Ponlo fácil:

- **Una página.** Para trainee y junior, siempre.
- **Lo más importante arriba.**
- **Frases cortas** y viñetas, no párrafos.

## La estructura

```text
NOMBRE APELLIDO
Frontend Developer · Lima, Perú · Remoto
email@ejemplo.com · linkedin.com/in/tunombre · github.com/tunombre · tuportafolio.com

PERFIL
2-3 líneas: qué haces, con qué tecnologías y qué buscas.

HABILIDADES
Lenguajes: JavaScript, TypeScript, HTML, CSS
Frameworks y librerías: React, Next.js, Tailwind CSS
Herramientas: Git, GitHub, Vite, Vitest, Figma

EXPERIENCIA (o PROYECTOS, si no tienes experiencia)
Puesto · Empresa · Fechas
- Logro con resultado
- Logro con resultado

PROYECTOS
Nombre del proyecto · enlace · tecnologías
- Qué hace y qué fue lo más interesante técnicamente

EDUCACIÓN
Carrera, bootcamp o cursos relevantes · Fechas

IDIOMAS
Español (nativo), Inglés (B2)
```

## Logros, no tareas

Este es el cambio que más mejora un CV. Una **tarea** dice qué hacías; un **logro** dice **qué conseguiste**.

| ❌ Tarea | ✅ Logro |
| --- | --- |
| Encargado del frontend de la web | Desarrollé el frontend de una tienda online con Next.js, que procesa más de 300 pedidos al mes |
| Arreglar bugs | Resolví más de 40 bugs de interfaz y añadí tests para que no volvieran a aparecer |
| Mejorar el rendimiento | Reduje el tiempo de carga de la home de 4,2 s a 1,8 s optimizando imágenes y dividiendo el JavaScript |
| Trabajo en equipo | Revisé pull requests de 3 compañeros y propuse una guía de estilos que el equipo adoptó |

La fórmula: **verbo de acción + qué hiciste + con qué + resultado (mejor con número)**.

Verbos que funcionan: *desarrollé, construí, reduje, automaticé, migré, diseñé, implementé, mejoré, lideré*.

## Si no tienes experiencia

Entonces tus **proyectos** son tu experiencia. Ponlos arriba y trátalos como si fueran trabajos:

```text
PROYECTOS

App del clima · clima.tunombre.dev · React, Vite, OpenWeather API
- Busca el clima de cualquier ciudad con resultados mientras escribes
- Cancelé peticiones antiguas con AbortController para evitar resultados desordenados
- Estados de carga, error y vacío; 100 en accesibilidad en Lighthouse

Lista de tareas · github.com/tunombre/todo · JavaScript, localStorage
- Filtros por estado, edición en línea y guardado en el navegador
- 15 tests con Vitest
```

Tres proyectos **bien hechos y publicados** valen más que diez tutoriales a medias. Que cada uno tenga **enlace funcionando** y un **README** decente.

¿Vienes de otra profesión? **Ponla**, en una línea por puesto, destacando lo que sirve en tecnología: atención al cliente, gestión de plazos, trabajo en equipo, análisis de datos.

## Qué no poner

- **Foto, edad, estado civil o DNI**: en muchos países no se piden y pueden generar sesgos. Revisa la costumbre del país al que aplicas.
- **Barras de nivel o porcentajes** en habilidades ("CSS 80%"). ¿80% de qué?
- **Tecnologías que no sabes usar** solo porque salieron en un curso. Te preguntarán por ellas.
- **"Proactivo, responsable, trabajo en equipo"** como lista de adjetivos. Demuéstralo con logros.
- **Un correo poco profesional** (gatito_rockero_99@...).

## Adapta el CV a cada oferta

No hace falta reescribirlo entero. Ten una versión base y, para cada oferta:

1. Lee la oferta y subraya las tecnologías y responsabilidades.
2. Ajusta el **perfil** para que hable de ese puesto.
3. Reordena las **habilidades** y los **proyectos** para que lo que piden aparezca primero.

Cinco minutos por oferta multiplican tus respuestas.

## Si aplicas a empresas de fuera

- Para EE. UU. y gran parte de Europa, escribe el CV **en inglés**.
- En EE. UU. se llama *resume* y es todavía más corto y directo.
- Indica tu **zona horaria** y si trabajas **en remoto**: *"Remote · Lima, Peru (UTC-5)"*.

## Checklist final

- [ ] Una página, una columna, PDF con texto seleccionable.
- [ ] Enlaces a GitHub, LinkedIn y portafolio que **funcionan**.
- [ ] Cada experiencia o proyecto tiene al menos un **logro** con resultado.
- [ ] Las palabras clave de la oferta aparecen (si son ciertas).
- [ ] Sin faltas de ortografía. Pídele a alguien que lo lea.
- [ ] El nombre del archivo es profesional: `Ana-Torres-Frontend-CV.pdf`.

## Errores comunes

- **Diseños muy creativos** que el ATS no puede leer.
- **Describir tareas** en lugar de logros.
- **Enlaces rotos** o repositorios vacíos.
- **El mismo CV para todas las ofertas.**
- **Dos o tres páginas** siendo junior.

## Para profundizar

- En este blog: **LinkedIn y GitHub como portafolio** y **Entrevista para trainee o junior**.

En resumen: un buen CV de developer es **simple** (para el ATS), **corto** (para la persona que lo lee en segundos) y está lleno de **logros con resultados**, no de tareas. Si no tienes experiencia, tus **proyectos publicados** son tu experiencia: trátalos como tal y adapta el CV a cada oferta.
