---
title: 'FastAPI vs Express: Python o Node.js para tu API'
description: 'La misma API REST con FastAPI (Python) y con Express (Node.js), lado a lado. Validación, documentación automática, rendimiento, ecosistema y empleo: una comparación práctica para elegir con criterio.'
date: 2026-12-17
series: backend
tags: [Backend, Python, Node.js, FastAPI, Express]
draft: false
---

Quieres construir una API y dudas entre dos de las opciones más populares: **Express** (JavaScript, Node.js) y **FastAPI** (Python). Las dos son excelentes. La elección depende más de **tu contexto** que de cuál es "mejor".

Vamos a escribir la misma API con las dos y compararlas en lo que importa.

> En el blog tienes **Express desde cero** y **FastAPI: crea una API REST con Python en minutos**, por si quieres profundizar en cualquiera.

## La misma API con las dos

Una ruta para listar tareas y otra para crear una, con validación.

### Express

```js
import express from 'express'
import { z } from 'zod'

const app = express()
app.use(express.json())

const tareas = []

const TareaSchema = z.object({
  titulo: z.string().min(1).max(100),
  prioridad: z.enum(['baja', 'media', 'alta']).default('media')
})

app.get('/tareas', (req, res) => {
  res.json(tareas)
})

app.post('/tareas', (req, res) => {
  const resultado = TareaSchema.safeParse(req.body)
  if (!resultado.success) {
    return res.status(422).json({ errores: resultado.error.issues })
  }
  const tarea = { id: tareas.length + 1, completada: false, ...resultado.data }
  tareas.push(tarea)
  res.status(201).json(tarea)
})

app.listen(3000)
```

### FastAPI

```python
from typing import Literal
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class TareaNueva(BaseModel):
    titulo: str = Field(min_length=1, max_length=100)
    prioridad: Literal["baja", "media", "alta"] = "media"


class Tarea(TareaNueva):
    id: int
    completada: bool = False


tareas: list[Tarea] = []


@app.get("/tareas")
def listar_tareas() -> list[Tarea]:
    return tareas


@app.post("/tareas", status_code=201)
def crear_tarea(datos: TareaNueva) -> Tarea:
    tarea = Tarea(id=len(tareas) + 1, **datos.model_dump())
    tareas.append(tarea)
    return tarea
```

```bash
fastapi dev main.py
```

## Lo que salta a la vista

### Validación

- En **Express** eliges y conectas una librería de validación (Zod, Joi...) y escribes el `if` del error.
- En **FastAPI**, la validación sale de los **type hints** y los modelos de **Pydantic**: declaras `datos: TareaNueva` y, si el body no cumple, FastAPI responde un `422` con el detalle **automáticamente**.

### Documentación automática

FastAPI genera una **documentación interactiva** de tu API (OpenAPI/Swagger) sin escribir nada: abre `http://localhost:8000/docs` y puedes ver y probar todas las rutas desde el navegador.

En Express se puede conseguir, pero hay que añadir librerías y, normalmente, describir las rutas a mano.

### Flexibilidad

Express es **minimalista**: te da lo básico y tú eliges cada pieza (validación, logs, estructura). Es más flexible, pero cada proyecto acaba siendo un poco distinto. FastAPI viene con más decisiones tomadas.

## La comparación

| | Express (Node.js) | FastAPI (Python) |
| --- | --- | --- |
| **Lenguaje** | JavaScript / TypeScript | Python |
| **Validación** | Librería aparte (Zod, Joi...) | Integrada con Pydantic y type hints |
| **Documentación de la API** | Con librerías extra | Automática en `/docs` |
| **Asincronía** | Todo es asíncrono por naturaleza (event loop) | Soporta `async def`; también funciones normales |
| **Rendimiento** | Muy bueno | Muy bueno; de lo más rápido en Python |
| **Madurez** | Desde 2010, enorme ecosistema | Desde 2018, muy popular y creciendo rápido |
| **Mismo lenguaje que el frontend** | ✅ Sí | ❌ No |
| **Ecosistema de datos e IA** | Correcto | Excelente (pandas, NumPy, scikit-learn, PyTorch...) |

### Sobre el rendimiento

Para la mayoría de APIs, **los dos son más que suficientemente rápidos**. Lo que más tarda casi siempre es la base de datos o las llamadas a otros servicios. No elijas por benchmarks.

## Cuándo elegir cada uno

**Express (o Node.js en general)** si:

- Eres **frontend** o fullstack con JavaScript: **un solo lenguaje** para todo, e incluso compartes tipos y validaciones entre frontend y backend.
- Tu equipo ya trabaja con Node.js.
- Haces aplicaciones en tiempo real (chats, notificaciones) con mucho I/O.
- Usas Next.js u otros frameworks del ecosistema JavaScript.

**FastAPI (o Python en general)** si:

- Tu API trabaja con **datos, ciencia de datos, machine learning o IA**: Python tiene el mejor ecosistema para eso.
- Tu equipo sabe Python (equipos de datos, científicos, backend Python).
- Valoras **validación y documentación automáticas** desde el primer minuto.
- Necesitas integrar scripts o librerías que ya existen en Python.

## ¿Y para conseguir trabajo?

Los dos tienen mucha demanda. Algunas pistas:

- Si vas a ser **frontend o fullstack JavaScript**, aprender **Node.js con Express** es lo más natural: reutilizas todo lo que sabes.
- Si te interesan los **datos o la IA**, **Python con FastAPI** te abre esas puertas.
- Lo que más valoran las empresas no es el framework, sino que entiendas **HTTP, REST, bases de datos, autenticación, validación y manejo de errores**. Eso es igual en los dos, y se transfiere de uno a otro en poco tiempo.

## Errores comunes

- **Elegir por benchmarks** en lugar de por el equipo y el proyecto.
- **Aprender los dos a medias** al mismo tiempo. Domina uno primero.
- **En FastAPI, usar `async def` con librerías que bloquean** (por ejemplo, un cliente de base de datos síncrono): bloqueas el servidor. Si la librería es síncrona, usa una función normal (`def`) y FastAPI la ejecutará en otro hilo.
- **En Express, no validar** la entrada porque "no viene incluido".

## Para profundizar

- En esta serie: **Express desde cero**, **Express vs Fastify** y **¿Qué pasa cuando escribes una URL y pulsas Enter?**.
- En este blog: **FastAPI: crea una API REST con Python en minutos** y **Python moderno: type hints, dataclasses y Pydantic**.

En resumen: **Express** es minimalista y flexible, y te permite usar **el mismo lenguaje** en frontend y backend. **FastAPI** trae **validación con Pydantic y documentación automática** de serie, y te da acceso al ecosistema de **datos e IA** de Python. Los dos son rápidos y demandados: elige según **tu equipo, tu proyecto y lo que ya sabes**, y céntrate en los conceptos, que son los mismos.
