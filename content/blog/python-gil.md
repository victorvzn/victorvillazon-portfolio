---
title: 'El GIL de Python explicado: por qué tus hilos no van más rápido (y qué hacer)'
description: 'El Global Interpreter Lock hace que, en Python, solo un hilo ejecute código a la vez. Qué es, por qué existe, cuándo importa y cuándo no, y cómo elegir entre threading, multiprocessing y asyncio. Incluye el Python sin GIL que está llegando.'
date: 2026-12-30
series: python
tags: [Python, Concurrencia, Rendimiento]
draft: false
---

Tienes un cálculo pesado en Python. Tu ordenador tiene 8 núcleos, así que lo divides en 4 **hilos** (*threads*) esperando que vaya 4 veces más rápido. Lo ejecutas... y tarda **lo mismo**. O más.

El culpable tiene nombre: el **GIL**. Y es una de las preguntas favoritas en entrevistas de Python.

## Qué es el GIL

El **GIL** (*Global Interpreter Lock*, bloqueo global del intérprete) es un candado dentro de **CPython** (el Python "normal" que descargas de python.org) que garantiza que **solo un hilo ejecute código Python a la vez**.

Puedes tener 4 hilos, pero en cada instante solo uno avanza. Los demás esperan su turno.

> El GIL es un detalle de **CPython**, no del lenguaje Python. Otras implementaciones (como Jython) no lo tienen. Pero como casi todo el mundo usa CPython, en la práctica "Python tiene GIL".

## ¿Por qué existe?

Por **simplicidad y velocidad** en el caso más común. CPython gestiona la memoria contando cuántas referencias tiene cada objeto. Sin un candado global, cada objeto necesitaría su propio candado para que dos hilos no corrompieran ese contador a la vez, lo que haría más lento el código normal de un solo hilo. Además, el GIL facilitó mucho escribir extensiones en C, que son parte de la razón del éxito del ecosistema de Python.

## Cuándo importa (y cuándo no)

La clave está en **qué hace tu programa la mayor parte del tiempo**:

| Tipo de trabajo | Ejemplos | ¿Afecta el GIL? |
| --- | --- | --- |
| **Limitado por I/O** (esperar) | Peticiones HTTP, consultas a la base de datos, leer archivos | ❌ Casi no: mientras un hilo **espera**, suelta el GIL y otro puede trabajar |
| **Limitado por CPU** (calcular) | Procesar imágenes, cálculos matemáticos, comprimir, bucles con millones de iteraciones en Python puro | ✅ Sí: los hilos no se ejecutan en paralelo |

Por eso **descargar 100 páginas con hilos sí va mucho más rápido**: casi todo el tiempo es espera de red. Pero **calcular números primos con hilos, no**.

## Compruébalo tú mismo

```python
import time
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor


def trabajo_cpu(n):
    # Cálculo puro: mantiene el GIL ocupado
    return sum(i * i for i in range(n))


def medir(nombre, executor_cls):
    inicio = time.perf_counter()
    with executor_cls(max_workers=4) as executor:
        list(executor.map(trabajo_cpu, [5_000_000] * 4))
    print(f"{nombre}: {time.perf_counter() - inicio:.2f} s")


if __name__ == "__main__":
    inicio = time.perf_counter()
    for _ in range(4):
        trabajo_cpu(5_000_000)
    print(f"Secuencial: {time.perf_counter() - inicio:.2f} s")

    medir("4 hilos", ThreadPoolExecutor)
    medir("4 procesos", ProcessPoolExecutor)
```

En un CPython normal (con GIL) verás algo parecido a esto:

```text
Secuencial: 1.89 s
4 hilos:    1.77 s    ← prácticamente igual
4 procesos: 1.04 s    ← aquí sí hay paralelismo
```

(Los números exactos dependen de tu ordenador. Los procesos no llegan a ir 4 veces más rápido porque crearlos y comunicarse con ellos también cuesta tiempo).

> El `if __name__ == "__main__":` es **obligatorio** con procesos en Windows y macOS: cada proceso nuevo importa tu archivo, y sin esa protección se crearían procesos sin fin.

## Las tres herramientas y cuándo usar cada una

### threading: para esperar muchas cosas a la vez

```python
from concurrent.futures import ThreadPoolExecutor
import urllib.request

urls = ["https://example.com"] * 10

def descargar(url):
    with urllib.request.urlopen(url, timeout=10) as respuesta:
        return len(respuesta.read())

with ThreadPoolExecutor(max_workers=10) as executor:
    tamanos = list(executor.map(descargar, urls))

print(tamanos)
```

Bueno para **I/O** con librerías normales (síncronas).

### multiprocessing: para calcular en paralelo

Cada **proceso** tiene **su propio intérprete y su propio GIL**, así que sí se ejecutan en paralelo en varios núcleos. A cambio, crear procesos cuesta más y **los datos se copian** entre ellos (no comparten memoria como los hilos).

Bueno para **CPU**: procesar muchas imágenes, cálculos pesados.

### asyncio: para muchísimas esperas con un solo hilo

Un solo hilo que **alterna entre tareas** mientras esperan. Muy eficiente para miles de conexiones simultáneas (APIs, websockets, scrapers), pero necesita librerías compatibles con `async` (como `httpx` o `aiohttp`). Lo vimos en **Programación asíncrona en Python con asyncio y async/await**.

### Resumen para decidir

| Tu problema | Usa |
| --- | --- |
| Muchas peticiones de red o archivos, librerías normales | `threading` / `ThreadPoolExecutor` |
| Miles de conexiones simultáneas | `asyncio` |
| Cálculos pesados en Python puro | `multiprocessing` / `ProcessPoolExecutor` |
| Cálculos con arrays o matrices | **NumPy** (u otras librerías en C), que hacen el trabajo pesado **fuera del GIL** |

Ese último punto es importante: librerías como **NumPy, pandas o PyTorch** ejecutan sus cálculos en código C optimizado y **sueltan el GIL** mientras tanto. Por eso Python es tan usado en ciencia de datos a pesar del GIL.

## El futuro: Python sin GIL

Desde **Python 3.13** existe una versión experimental de CPython **sin GIL** (*free-threaded*), propuesta en el PEP 703. Con ella, los hilos sí pueden ejecutarse en paralelo en varios núcleos. Desde **Python 3.14** esta versión ya tiene soporte oficial, aunque sigue siendo **opcional** (se instala aparte) y no todas las librerías con extensiones en C son compatibles todavía.

En la práctica: el GIL va a ir dejando de ser un problema en los próximos años, pero hoy la mayoría de proyectos siguen usando el CPython con GIL, así que **conviene entenderlo**.

## Cómo explicarlo en una entrevista

> "El GIL es un candado de CPython que permite que solo un hilo ejecute bytecode de Python a la vez. Simplifica la gestión de memoria, pero impide que los hilos aprovechen varios núcleos en tareas de CPU. Para trabajo de I/O no es un problema, porque los hilos sueltan el GIL mientras esperan, así que uso threading o asyncio. Para trabajo de CPU uso multiprocessing o librerías como NumPy, que trabajan fuera del GIL. Y desde Python 3.13 existe una versión de CPython sin GIL."

## Errores comunes

- **Usar hilos para acelerar cálculos** en Python puro.
- **Pensar que el GIL hace tu código seguro entre hilos**: no protege tus propias operaciones (como `contador += 1`, que son varios pasos). Si varios hilos modifican los mismos datos, sigues necesitando un `threading.Lock`.
- **Usar multiprocessing para tareas de red**: funciona, pero gasta mucho más que hilos o asyncio.
- **Olvidar el `if __name__ == "__main__":`** con procesos.
- **Culpar al GIL** sin medir: muchas veces el problema es un algoritmo lento o una consulta a la base de datos.

## Para profundizar

- En esta serie: **Programación asíncrona en Python con asyncio y async/await** y **Generadores en Python**.
- En la serie Backend: **Node.js en varios núcleos: worker threads, cluster y PM2**, cómo se resuelve el mismo problema en Node.js.

En resumen: el **GIL** hace que en CPython **solo un hilo ejecute código Python a la vez**. Para tareas de **I/O** no importa (usa **threading** o **asyncio**); para tareas de **CPU**, usa **multiprocessing** o librerías como **NumPy**. Python sin GIL ya existe como opción desde la 3.13, pero hoy lo normal sigue siendo trabajar con él.
