---
title: 'Generadores en Python: yield, expresiones generadoras y cómo procesar datos sin llenar la memoria'
description: 'Un generador produce valores de uno en uno, solo cuando se los pides. Qué hace yield, la diferencia con return, expresiones generadoras, pipelines para archivos enormes y cuándo usarlos, con ejemplos que puedes ejecutar.'
date: 2026-12-20
series: python
tags: [Python, Generadores, Rendimiento]
draft: false
---

Imagina que tienes un archivo de registros de 5 GB y quieres contar cuántas líneas contienen la palabra `ERROR`. Si lo cargas entero en una lista, tu programa necesita 5 GB de memoria (o más). Si lo procesas **línea a línea**, necesitas la memoria de **una sola línea**.

Los **generadores** son la herramienta de Python para trabajar así: producir valores **de uno en uno**, solo cuando se necesitan.

> Necesitas conocer funciones, bucles `for` y comprensiones de listas. Si no, mira antes **Python: funciones, parámetros, *args, **kwargs y lambda** y **Python: comprensiones de listas, diccionarios y sets**.

## De return a yield

Una función normal **devuelve todo de golpe** con `return`:

```python
def primeros_cuadrados(n):
    resultado = []
    for i in range(n):
        resultado.append(i * i)
    return resultado

print(primeros_cuadrados(5))  # [0, 1, 4, 9, 16]
```

Un **generador** usa **`yield`** en lugar de `return`:

```python
def primeros_cuadrados(n):
    for i in range(n):
        yield i * i

for cuadrado in primeros_cuadrados(5):
    print(cuadrado)
```

La diferencia es enorme:

- `return` **termina** la función y devuelve el valor.
- `yield` **entrega un valor y pausa** la función. La próxima vez que se le pida un valor, **continúa justo donde se quedó**.

## Qué pasa por dentro

Llamar a una función generadora **no ejecuta su código**: devuelve un **objeto generador**. El código se ejecuta poco a poco, cada vez que le pides el siguiente valor con `next()` (o con un `for`, que llama a `next()` por ti):

```python
def contar_hasta_tres():
    print("Empiezo")
    yield 1
    print("Sigo")
    yield 2
    print("Casi termino")
    yield 3
    print("Fin")

gen = contar_hasta_tres()
print(gen)          # <generator object contar_hasta_tres at 0x...>  (todavía no imprimió "Empiezo")

print(next(gen))    # Empiezo  → 1
print(next(gen))    # Sigo     → 2
print(next(gen))    # Casi termino → 3
next(gen)           # Fin      → StopIteration
```

Cuando la función termina, el generador lanza `StopIteration`. El bucle `for` lo detecta y se detiene solo, por eso nunca lo ves.

> **Un generador solo se puede recorrer una vez.** Cuando se agota, ya no da más valores. Si necesitas recorrerlo otra vez, crea uno nuevo (o guarda los valores en una lista).

## La ventaja: memoria

```python
import sys

lista = [i * i for i in range(1_000_000)]
generador = (i * i for i in range(1_000_000))

print(sys.getsizeof(lista))      # unos 8 MB
print(sys.getsizeof(generador))  # unos 200 bytes
```

La lista guarda **un millón de números**. El generador solo guarda **cómo calcular el siguiente**.

## Expresiones generadoras

Igual que una comprensión de lista, pero con **paréntesis** en lugar de corchetes:

```python
cuadrados_lista = [x * x for x in range(10)]   # lista: todo en memoria
cuadrados_gen = (x * x for x in range(10))     # generador: bajo demanda
```

Son perfectas para pasar directamente a funciones como `sum`, `max`, `any` o `all`:

```python
precios = [40, 25, 120, 60]

total = sum(p * 1.18 for p in precios)          # no crea una lista intermedia
hay_caros = any(p > 100 for p in precios)       # se detiene en cuanto encuentra uno
print(round(total, 2), hay_caros)               # 289.1 True
```

## Un caso real: procesar un archivo enorme

Abrir un archivo y recorrerlo con `for` **ya es perezoso**: lee línea a línea. Combinándolo con generadores puedes construir un **pipeline**, donde cada paso procesa un elemento y lo pasa al siguiente:

```python
def leer_lineas(ruta):
    with open(ruta, encoding="utf-8") as archivo:
        for linea in archivo:
            yield linea.rstrip("\n")


def solo_errores(lineas):
    for linea in lineas:
        if "ERROR" in linea:
            yield linea


def extraer_mensaje(lineas):
    for linea in lineas:
        # "2026-12-10 10:00:01 ERROR Pago rechazado" → "Pago rechazado"
        yield linea.split("ERROR", 1)[1].strip()


mensajes = extraer_mensaje(solo_errores(leer_lineas("app.log")))

for mensaje in mensajes:
    print(mensaje)
```

Aunque `app.log` pese 5 GB, en memoria solo hay **una línea a la vez**. Y cada función hace **una cosa**, fácil de entender y de probar.

## Generadores infinitos

Como solo calculan bajo demanda, un generador puede ser **infinito**:

```python
from itertools import islice

def ids_de_pedido():
    numero = 1
    while True:
        yield f"PED-{numero:05d}"
        numero += 1

ids = ids_de_pedido()
print(next(ids))                 # PED-00001
print(next(ids))                 # PED-00002
print(list(islice(ids, 3)))      # ['PED-00003', 'PED-00004', 'PED-00005']
```

`itertools.islice` toma solo los primeros N elementos de cualquier iterable. El módulo **`itertools`** tiene muchas más herramientas para trabajar con generadores (`chain`, `count`, `cycle`, `batched`...).

## yield from

Para entregar todos los valores de otro iterable desde un generador:

```python
def todos_los_productos(categorias):
    for categoria in categorias:
        yield from categoria["productos"]

categorias = [
    {"nombre": "Ropa", "productos": ["Polo", "Casaca"]},
    {"nombre": "Accesorios", "productos": ["Gorra"]},
]
print(list(todos_los_productos(categorias)))  # ['Polo', 'Casaca', 'Gorra']
```

`yield from categoria["productos"]` equivale a `for p in categoria["productos"]: yield p`.

## ¿Cuándo usar un generador?

| ✅ Sí | ❌ Mejor una lista |
| --- | --- |
| Muchos datos o un tamaño desconocido | Pocos datos |
| Archivos grandes, resultados paginados de una API | Necesitas recorrerlos varias veces |
| Solo vas a recorrer los datos una vez | Necesitas acceder por índice (`datos[3]`) o saber la longitud (`len`) |
| Secuencias infinitas | Necesitas ordenarlos o darles la vuelta |
| Pipelines de transformación | |

## Errores comunes

- **Intentar recorrer un generador dos veces** y no entender por qué la segunda vez está vacío.
- **Hacer `len()` o `gen[0]`** sobre un generador: no funciona. Conviértelo antes con `list()` si de verdad lo necesitas.
- **Convertir todo a lista "por si acaso"** (`list(generador)`) y perder la ventaja de memoria.
- **Confundir `(x for x in ...)` con una tupla**: es un generador. Para una tupla, usa `tuple(x for x in ...)`.
- **Esperar que el código se ejecute al llamar a la función**: no se ejecuta hasta que pides el primer valor.

## Para profundizar

- En esta serie: **Python: comprensiones de listas, diccionarios y sets**, **Python: archivos, JSON, CSV y manejo de errores** y **Programación asíncrona en Python con asyncio**.
- En la serie JavaScript: **Iteradores y generadores en JavaScript: function\*, yield y for await**, la misma idea en otro lenguaje.

En resumen: un **generador** es una función con **`yield`** que produce valores **de uno en uno** y se **pausa** entre ellos. Ocupa muy poca memoria, permite **secuencias infinitas** y **pipelines** para procesar archivos enormes. Usa **expresiones generadoras** (`(x for x in ...)`) con `sum`, `any` o `max`, y recuerda que **solo se pueden recorrer una vez**.
