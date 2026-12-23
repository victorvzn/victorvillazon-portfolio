---
title: 'API Gateway + Lambda + DynamoDB: un CRUD serverless completo'
description: 'Cómo crear una API REST serverless de verdad: una tabla de DynamoDB (claves de partición y ordenación, por qué no es SQL), una Lambda con el SDK v3 y DynamoDBDocumentClient, permisos mínimos en su rol y rutas con API Gateway HTTP API.'
date: 2026-12-23
series: devops
tags: [AWS, API Gateway, DynamoDB, Lambda, Serverless, Avanzado]
draft: false
---

En el post de Lambda creaste una mini API de tareas, pero tenía dos problemas: **perdía los datos** (los guardaba en una variable) y la URL era pública sin ningún control. Hoy montas la versión que usaría un equipo, con la combinación serverless más típica de AWS:

```bash
Cliente → API Gateway (rutas, límites) → Lambda (tu código) → DynamoDB (los datos)
```

- **API Gateway**: la "puerta" de tu API. Recibe las peticiones HTTP, decide qué Lambda llamar según la ruta y aplica límites, CORS y autenticación.
- **Lambda**: tu código, como en el post anterior.
- **DynamoDB**: la base de datos serverless de AWS. No hay servidor que encender ni apagar: pagas por lo que guardas y lo que lees.

## DynamoDB para quien viene de SQL

Si has usado SQL (PostgreSQL, MySQL), DynamoDB te va a resultar raro al principio. Es una base de datos **NoSQL** de tipo **clave-valor**:

| SQL | DynamoDB |
| --- | --- |
| Tabla | Tabla |
| Fila | **Ítem** (un objeto JSON) |
| Columna | **Atributo** |
| Clave primaria | **Clave de partición** (y opcionalmente **de ordenación**) |
| Esquema fijo: todas las filas tienen las mismas columnas | Sin esquema: cada ítem puede tener atributos distintos |
| `SELECT ... WHERE cualquier_columna = ...` | Buscas **por la clave**. Buscar por otra cosa requiere índices o recorrer toda la tabla |
| `JOIN` | No existe |

La idea clave: **en DynamoDB diseñas la tabla pensando en cómo vas a leer los datos**, no al revés. Es rapidísima (milisegundos con cualquier cantidad de datos) siempre que leas por la clave.

### Las claves

- **Clave de partición** (*partition key*): identifica el ítem. Con solo esta clave, debe ser única, como un `id`.
- **Clave de ordenación** (*sort key*), opcional: permite tener varios ítems con la misma clave de partición, ordenados. Por ejemplo, partición `usuarioId` y ordenación `fecha`: "dame las tareas del usuario 42 de diciembre" es una consulta rápida.

Hoy usaremos lo más simple: una clave de partición `id`.

## Paso 1: crear la tabla

1. En la consola, busca **DynamoDB** → **Crear tabla**.
2. **Nombre**: `tareas`.
3. **Clave de partición**: `id`, tipo **String**.
4. **Configuración**: personalizada → **Modo de capacidad: Bajo demanda** (*on-demand*). Pagas por petición y no tienes que calcular nada.
5. **Crear tabla**.

## Paso 2: la Lambda

Crea una función `tareas-api` con Node.js, como en el post de Lambda. Esta vez **no** le crees una URL de función: la llamará API Gateway.

Las Lambdas de Node.js **ya incluyen el SDK de AWS v3**, así que puedes importarlo sin subir un `.zip`. Usaremos `DynamoDBDocumentClient`, que te deja trabajar con objetos de JavaScript normales:

```js
// index.mjs
import { randomUUID } from 'node:crypto'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  DynamoDBDocumentClient,
  ScanCommand,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand
} from '@aws-sdk/lib-dynamodb'

// Fuera del handler: se crea una vez y se reutiliza entre llamadas
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const TABLA = process.env.TABLA

function responder(statusCode, datos) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: datos === undefined ? '' : JSON.stringify(datos)
  }
}

export const handler = async (event) => {
  const id = event.pathParameters?.id

  try {
    switch (event.routeKey) {
      case 'GET /tareas': {
        const { Items } = await db.send(new ScanCommand({ TableName: TABLA }))
        return responder(200, Items)
      }

      case 'GET /tareas/{id}': {
        const { Item } = await db.send(new GetCommand({ TableName: TABLA, Key: { id } }))
        return Item ? responder(200, Item) : responder(404, { error: 'No existe esa tarea' })
      }

      case 'POST /tareas': {
        const { texto } = JSON.parse(event.body ?? '{}')
        if (typeof texto !== 'string' || !texto.trim()) {
          return responder(400, { error: 'El texto es obligatorio' })
        }
        const tarea = { id: randomUUID(), texto: texto.trim(), hecha: false, creada: new Date().toISOString() }
        await db.send(new PutCommand({ TableName: TABLA, Item: tarea }))
        return responder(201, tarea)
      }

      case 'PATCH /tareas/{id}': {
        const { hecha } = JSON.parse(event.body ?? '{}')
        if (typeof hecha !== 'boolean') {
          return responder(400, { error: '"hecha" debe ser true o false' })
        }
        const { Attributes } = await db.send(new UpdateCommand({
          TableName: TABLA,
          Key: { id },
          UpdateExpression: 'SET hecha = :hecha',
          ConditionExpression: 'attribute_exists(id)', // falla si la tarea no existe
          ExpressionAttributeValues: { ':hecha': hecha },
          ReturnValues: 'ALL_NEW'
        }))
        return responder(200, Attributes)
      }

      case 'DELETE /tareas/{id}': {
        await db.send(new DeleteCommand({ TableName: TABLA, Key: { id } }))
        return responder(204)
      }

      default:
        return responder(404, { error: `No existe ${event.routeKey}` })
    }
  } catch (error) {
    if (error.name === 'ConditionalCheckFailedException') {
      return responder(404, { error: 'No existe esa tarea' })
    }
    if (error instanceof SyntaxError) {
      return responder(400, { error: 'El cuerpo no es un JSON válido' })
    }
    console.error(error)
    return responder(500, { error: 'Error interno' })
  }
}
```

Cosas nuevas respecto al post de Lambda:

- **`event.routeKey`**: API Gateway nos dice qué ruta coincidió, como `"GET /tareas/{id}"`. Así no tenemos que analizar la URL a mano.
- **`event.pathParameters.id`**: el valor de `{id}` en la URL.
- **`process.env.TABLA`**: el nombre de la tabla viene de una variable de entorno, para poder usar otra tabla en cada entorno. Añádela en **Configuración** → **Variables de entorno**: `TABLA` = `tareas`.
- **`ConditionExpression`**: sin ella, `UpdateCommand` **crearía** la tarea si no existe. Así, si no existe, lanza un error que convertimos en 404.

## Paso 3: los permisos (mínimos)

Si llamas ahora a la función, fallará con un **AccessDeniedException**: su rol de ejecución no tiene permiso para usar DynamoDB.

1. En la función → **Configuración** → **Permisos** → haz clic en el nombre del **rol**.
2. **Agregar permisos** → **Crear política insertada** → pestaña **JSON**:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Scan",
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem"
      ],
      "Resource": "arn:aws:dynamodb:us-east-1:123456789012:table/tareas"
    }
  ]
}
```

Cambia la región y el ID de cuenta por los tuyos (el ARN completo aparece en la pestaña **Información general** de la tabla). Fíjate: **solo esas cinco acciones, solo esa tabla**. Nada de `AmazonDynamoDBFullAccess`. Es el mínimo privilegio del post de IAM.

## Paso 4: API Gateway

API Gateway tiene dos tipos de API para esto: **REST API** (más antigua, con más funciones) y **HTTP API** (más sencilla, más rápida y más barata). Para la mayoría de casos, **HTTP API**.

1. En la consola, busca **API Gateway** → **Crear API** → **HTTP API** → **Crear**.
2. **Integraciones**: añade **Lambda** → `tareas-api`.
3. **Nombre de la API**: `tareas`.
4. **Configurar rutas**: crea estas cinco, todas con la integración `tareas-api`:

| Método | Ruta |
| --- | --- |
| `GET` | `/tareas` |
| `POST` | `/tareas` |
| `GET` | `/tareas/{id}` |
| `PATCH` | `/tareas/{id}` |
| `DELETE` | `/tareas/{id}` |

5. **Etapas**: deja `$default` con **implementación automática**.
6. **Crear**.

API Gateway añade solo el permiso para invocar la Lambda. Te dará una **URL de invocación** como `https://abc123.execute-api.us-east-1.amazonaws.com`.

## Paso 5: probarla

```bash
URL=https://abc123.execute-api.us-east-1.amazonaws.com

# Crear
curl -X POST $URL/tareas -H "Content-Type: application/json" -d '{"texto": "Aprender DynamoDB"}'

# Listar
curl $URL/tareas

# Marcar como hecha (usa el id que te devolvió el POST)
curl -X PATCH $URL/tareas/EL-ID -H "Content-Type: application/json" -d '{"hecha": true}'

# Borrar
curl -X DELETE $URL/tareas/EL-ID
```

Ve a DynamoDB → tu tabla → **Explorar elementos**: ahí están tus tareas. Y esta vez **no desaparecen**.

## Proteger la API

Con API Gateway tienes, sin tocar el código:

- **Límites de peticiones** (*throttling*): en **Etapas** → `$default` → **Limitación**, por ejemplo 10 peticiones por segundo. Protege tu factura de un bucle infinito o un abuso.
- **CORS**: en el menú **CORS**, añade el origen de tu frontend. Así no necesitas cabeceras CORS en la Lambda.
- **Autorizadores**: en **Autorización** puedes exigir un token JWT (por ejemplo, de **Cognito**, Auth0 o Clerk) antes de que la petición llegue a tu código.

## `Scan` vs `Query`: el gran aviso

`ScanCommand` **lee la tabla entera**. Con 20 tareas da igual; con un millón, es lento y caro (pagas por cada ítem leído). Además, devuelve como máximo 1 MB por llamada, así que con tablas grandes tendrías que paginar.

En una app real, diseñarías la tabla para usar **`QueryCommand`**, que busca por clave de partición. Por ejemplo, con partición `usuarioId` y ordenación `id`:

```js
import { QueryCommand } from '@aws-sdk/lib-dynamodb'

const { Items } = await db.send(new QueryCommand({
  TableName: TABLA,
  KeyConditionExpression: 'usuarioId = :u',
  ExpressionAttributeValues: { ':u': usuarioId }
}))
```

"Las tareas de este usuario" en milisegundos, tenga la tabla los ítems que tenga.

## ¿DynamoDB o una base de datos SQL?

| ✅ DynamoDB encaja | ❌ Mejor SQL (RDS, por ejemplo) |
| --- | --- |
| Sabes de antemano cómo vas a consultar los datos | Necesitas consultas flexibles y `JOIN` |
| Mucho tráfico o tráfico muy irregular | Informes y filtros por cualquier campo |
| Serverless puro, sin conexiones que gestionar | El equipo conoce SQL y el modelo es muy relacional |

## Tu turno

1. Crea la tabla, la Lambda, la política mínima y la HTTP API, y prueba el CRUD con `curl`.
2. Añade un campo opcional `prioridad` (`"alta"`, `"media"`, `"baja"`) al crear una tarea, validándolo.
3. Configura un límite de 5 peticiones por segundo y lanza muchas seguidas para ver el error **429 Too Many Requests**.
4. Mira en CloudWatch los logs de la Lambda y encuentra el `routeKey` de cada llamada (añade un `console.log` si hace falta).
5. Reto: llama a la API desde una página con `fetch` y configura CORS en API Gateway.
6. Cuando termines, borra la API, la Lambda y la tabla.

## Errores comunes

- **AccessDeniedException**: falta la política en el rol de la Lambda, o el ARN de la tabla tiene otra región o cuenta.
- **`Missing Authentication Token`** o **404** de API Gateway: la ruta no existe. Revisa el método y la ruta exactos.
- **`UpdateCommand` crea ítems** que no existían: añade `ConditionExpression: 'attribute_exists(id)'`.
- **Usar `Scan` para todo** en tablas grandes. Diseña la clave para usar `Query`.
- **Poner el nombre de la tabla en el código**: usa una variable de entorno para tener una tabla por entorno.
- **Olvidar el `JSON.parse(event.body)`**: el cuerpo llega como texto.

## Para profundizar

- [Tutorial: CRUD con HTTP API, Lambda y DynamoDB (documentación oficial, en inglés)](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-dynamo-db.html)
- [Prácticas recomendadas para diseñar con DynamoDB (documentación oficial, en inglés)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html)

En resumen: **API Gateway** recibe las peticiones y las envía a tu **Lambda** según la ruta (`event.routeKey`, `event.pathParameters`), y la Lambda guarda los datos en **DynamoDB** con el **SDK v3** y `DynamoDBDocumentClient`. El rol de la Lambda necesita **solo** las acciones y la tabla que usa. DynamoDB es rapidísimo **leyendo por la clave**: diseña la tabla según cómo vas a consultarla y evita **`Scan`** en tablas grandes.
