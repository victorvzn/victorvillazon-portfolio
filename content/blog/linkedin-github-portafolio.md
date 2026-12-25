---
title: 'LinkedIn y GitHub como portafolio: que te encuentren y quieran hablar contigo'
description: 'Cómo optimizar tu perfil de LinkedIn para que te encuentren los reclutadores y cómo dejar tu GitHub listo para que alguien técnico lo revise: titular, fotos, README de perfil, repos fijados y READMEs de proyecto.'
date: 2026-12-25
series: carrera
tags: [Carrera, Empleo, GitHub]
draft: false
---

Cuando envías un CV, lo primero que suele hacer quien lo recibe es **abrir tu LinkedIn y tu GitHub**. Y muchas ofertas ni siquiera se publican: los reclutadores **buscan** perfiles en LinkedIn y escriben directamente.

Así que esos dos perfiles trabajan por ti incluso cuando no estás buscando. En este post los dejamos listos.

## LinkedIn: para que te encuentren

Los reclutadores buscan en LinkedIn con palabras clave, como en Google: *"frontend developer react lima"*. Tu perfil tiene que contener esas palabras en los sitios que más pesan.

### El titular

Es lo que aparece debajo de tu nombre en todas partes. **No pongas solo "Estudiante" o "Buscando oportunidades"**.

| ❌ | ✅ |
| --- | --- |
| Estudiante | Frontend Developer · React · TypeScript · Next.js |
| Buscando mi primera oportunidad | Junior Frontend Developer · React, JavaScript y accesibilidad web |
| Apasionado por la tecnología | Fullstack Developer · Node.js · React · PostgreSQL |

Fórmula: **puesto que buscas + 2-4 tecnologías principales**.

### Foto y portada

- **Foto**: tu cara, de frente, con luz natural y fondo sencillo. No hace falta traje.
- **Portada**: algo simple con tu puesto y tus tecnologías, o una imagen neutra. Mejor que el fondo gris por defecto.

### El "Acerca de"

Tres párrafos cortos:

1. **Qué haces y con qué**: "Soy desarrollador frontend y trabajo con React, TypeScript y Tailwind."
2. **Qué has construido o logrado**: uno o dos proyectos o logros concretos.
3. **Qué buscas y cómo contactarte**: "Busco mi primer puesto como frontend junior, en remoto o en Lima. Escríbeme a..."

### Experiencia y proyectos

- Usa la sección **Experiencia** igual que en tu CV: **logros**, no tareas.
- Añade tus proyectos en **Proyectos** o **Destacados**, con enlace a la demo y al repositorio.

### Ajustes que casi nadie toca

- **Open to work**: actívalo. Puedes elegir que solo lo vean los reclutadores, sin el marco verde en la foto.
- **URL personalizada**: cambia `linkedin.com/in/ana-torres-3b8f72a19` por `linkedin.com/in/anatorres`.
- **Ubicación y modalidad**: pon tu ciudad real e indica si aceptas remoto.
- **Idiomas**: si tienes inglés, ponlo con un nivel honesto.

### Publicar (aunque te dé vergüenza)

No hace falta ser influencer. Publicar **una vez al mes** sobre algo que aprendiste o construiste hace que aparezcas más y da algo que mirar a quien visita tu perfil:

> "Esta semana aprendí a cancelar peticiones con AbortController. Lo usé en mi app del clima para que no aparezcan resultados viejos al escribir rápido. Os dejo el código y lo que me costó entenderlo 👇"

## GitHub: para que te revise alguien técnico

Quien abre tu GitHub dedica **uno o dos minutos**. Mira tu perfil, tus repos fijados y, si le interesa, el README y el código de uno de ellos.

### README de perfil

Si creas un repositorio con **el mismo nombre que tu usuario** (por ejemplo, `anatorres/anatorres`) y le pones un `README.md`, GitHub lo muestra en tu perfil. Úsalo como presentación:

```markdown
# Hola, soy Ana 👋

Frontend developer junior. Trabajo con **React, TypeScript y Tailwind**.

- 🔭 Ahora mismo: construyendo una app de recetas con Next.js
- 🌱 Aprendiendo: testing con Vitest y Testing Library
- 📫 Contacto: ana@ejemplo.com · linkedin.com/in/anatorres

## Proyectos destacados

- [App del clima](https://clima.ejemplo.dev): React + API real, con estados de carga y error
- [Lista de tareas](https://todo.ejemplo.dev): JavaScript puro, localStorage y tests
```

Corto. No hace falta llenarlo de insignias, contadores de visitas ni gráficas animadas.

### Repos fijados

Puedes **fijar hasta 6 repositorios** en tu perfil. Elige tus **3-6 mejores proyectos**, no los ejercicios del curso. Que cada uno tenga:

- **Nombre claro** (`app-clima`, no `proyecto-final-v2-definitivo`).
- **Descripción** de una línea y el **enlace a la demo** en el campo *Website*.
- **Temas** (*topics*): `react`, `typescript`, `api`...

### El README de cada proyecto

Es lo que más diferencia a un candidato. Uno bueno tiene:

```markdown
# App del clima

Busca el clima actual de cualquier ciudad. [Ver demo](https://clima.ejemplo.dev)

![Captura de la app](./captura.png)

## Tecnologías
React, Vite, OpenWeather API, CSS Modules.

## Qué aprendí / decisiones técnicas
- Cancelo la petición anterior con AbortController para no mostrar resultados viejos.
- Debounce de 300 ms para no hacer una petición por cada tecla.
- Estados de carga, error y vacío.

## Cómo ejecutarlo
npm install
npm run dev

## Qué mejoraría
- Tests de los componentes con Testing Library.
- Guardar las ciudades favoritas.
```

La sección **"Qué aprendí / decisiones técnicas"** es oro: le enseña al entrevistador **cómo piensas** antes de hablar contigo.

### El historial de commits

Alguien técnico puede abrir tus commits. Mensajes como `cambios`, `asdf` o `final final ahora sí` dan mala impresión. Lo explico en **Cómo escribir buenos mensajes de commit y pull requests**.

### ¿Y los cuadraditos verdes?

El gráfico de contribuciones **no es lo importante**. Nadie te va a contratar por tener todo verde, y forzarlo con commits vacíos se nota. Mejor pocos proyectos buenos que actividad constante sin contenido.

## Tu portafolio web

Si tienes una web personal, que enlace a todo y todo enlace a ella: CV, LinkedIn, GitHub. No necesita ser espectacular: tu nombre, a qué te dedicas, 3-4 proyectos con capturas y enlaces, y cómo contactarte. Y que funcione bien en el móvil: muchos reclutadores la abrirán desde ahí.

## Checklist

- [ ] Titular de LinkedIn con puesto y tecnologías.
- [ ] "Acerca de" con qué haces, qué has hecho y qué buscas.
- [ ] Open to work activado y URL personalizada.
- [ ] README de perfil en GitHub.
- [ ] 3-6 repos fijados, con descripción, demo y README completo.
- [ ] Todos los enlaces funcionan (pruébalos en el móvil).

## Errores comunes

- **Titular genérico** ("Estudiante", "Apasionado por la tecnología").
- **Repos fijados que son ejercicios de clase** o están vacíos.
- **Proyectos sin README** o sin demo.
- **Datos que no coinciden** entre CV, LinkedIn y portafolio (fechas, puestos).
- **Perfil abandonado**: el último cambio es de hace tres años.

## Para profundizar

- En este blog: **Un CV de developer que pase los filtros**, **Publica tu web gratis: GitHub Pages, Netlify y Vercel** y **Git y GitHub desde cero**.

En resumen: en **LinkedIn**, pon tus palabras clave en el **titular** y el **"Acerca de"** para que te encuentren. En **GitHub**, fija tus **mejores 3-6 proyectos** con un **README** que explique qué hacen, cómo los ejecutas y **qué decisiones tomaste**. Es tu portafolio trabajando mientras duermes.
