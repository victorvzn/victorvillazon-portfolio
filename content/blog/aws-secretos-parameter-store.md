---
title: 'Secretos en AWS: Parameter Store vs Secrets Manager (adiós al .env en producción)'
description: 'Dónde guardar contraseñas, tokens y configuración en AWS: Parameter Store y SecureString, Secrets Manager y la rotación automática, cuándo usar cada uno, cómo leerlos desde Node.js con el SDK v3 y caché, permisos mínimos y una convención de nombres por entorno.'
date: 2026-12-25
series: devops
tags: [AWS, Seguridad, Secretos, Node.js, Intermedio]
draft: false
---

En tu ordenador, los secretos de la app (la contraseña de la base de datos, la clave de la API de pagos, el token de un servicio de email) viven en un archivo `.env` que nunca se sube a Git. Pero en producción, ¿dónde va ese `.env`?

Las respuestas que **no** debes dar: "en el repo", "en un mensaje de Slack", "en la variable de entorno de la Lambda escrita a mano". En AWS hay dos servicios pensados para esto: **Parameter Store** y **Secrets Manager**.

## Configuración vs secretos

Primero, distingue dos cosas:

- **Configuración**: valores que cambian entre entornos pero **no son secretos**. La URL de la API, el nombre de una tabla, el nivel de logs. Si se filtran, no pasa nada grave.
- **Secretos**: valores que dan acceso a algo. Contraseñas, tokens, claves privadas. Si se filtran, alguien puede entrar donde no debe.

Los dos deben estar **fuera del código**, pero los secretos necesitan además ir **cifrados** y con acceso **controlado y registrado**.

## Parameter Store

**Parameter Store** es una parte de **AWS Systems Manager** (SSM). Es un almacén de parámetros clave-valor con tres tipos:

| Tipo | Para qué |
| --- | --- |
| `String` | Configuración normal: `https://api.mi-app.com` |
| `StringList` | Una lista separada por comas: `es,en,pt` |
| `SecureString` | Un **secreto**, cifrado con **KMS** (el servicio de claves de cifrado de AWS) |

Los parámetros del nivel **Estándar** no tienen coste de almacenamiento, lo que lo hace perfecto para la mayoría de equipos.

### Nombres con jerarquía

Los nombres se organizan como rutas de carpetas. Una convención muy habitual:

```bash
/<app>/<entorno>/<nombre>

/tienda/dev/DB_URL
/tienda/dev/STRIPE_SECRET_KEY
/tienda/prod/DB_URL
/tienda/prod/STRIPE_SECRET_KEY
```

Así puedes leer **todos** los parámetros de un entorno de golpe y dar permisos por carpeta: "la app de producción solo puede leer `/tienda/prod/*`".

### Crear parámetros

Desde la consola (**Systems Manager** → **Parameter Store** → **Crear parámetro**) o con la CLI:

```bash
# Configuración normal
aws ssm put-parameter --name /tienda/dev/API_URL --type String \
  --value "https://dev.api.mi-tienda.com"

# Un secreto (cifrado)
aws ssm put-parameter --name /tienda/dev/STRIPE_SECRET_KEY --type SecureString \
  --value "sk_test_51Abc..."
```

> ⚠️ Lo que escribes en la terminal queda en el **historial** del shell. Para secretos reales, créalos desde la consola o borra la línea del historial después.

Leerlos:

```bash
aws ssm get-parameter --name /tienda/dev/STRIPE_SECRET_KEY --with-decryption \
  --query Parameter.Value --output text

# Todos los de un entorno
aws ssm get-parameters-by-path --path /tienda/dev --with-decryption
```

Sin `--with-decryption`, un `SecureString` se devuelve cifrado (ilegible).

## Secrets Manager

**Secrets Manager** es un servicio dedicado **solo** a secretos. Hace lo mismo que un `SecureString`, y además:

- **Rotación automática**: cambia la contraseña cada cierto tiempo (por ejemplo, cada 30 días) y actualiza la base de datos a la vez. Para RDS viene ya preparado.
- **Integración con RDS**: en el post de RDS elegiste "Administrada en AWS Secrets Manager" para la contraseña maestra: RDS la creó aquí y la rota él solo.
- Un secreto puede guardar un **JSON** con varios valores (usuario, contraseña, host, puerto).
- Se puede compartir entre cuentas y replicar en otras regiones.

A cambio, **cuesta** una pequeña cantidad al mes **por cada secreto**, más un coste por cada cantidad de llamadas a la API.

## ¿Cuál uso?

| | Parameter Store | Secrets Manager |
| --- | --- | --- |
| Configuración no secreta | ✅ | ❌ (no tiene sentido pagar por ello) |
| Secretos sencillos (tokens de APIs) | ✅ `SecureString` | ✅ |
| Contraseñas que deben **rotar** | Tendrías que hacerlo tú | ✅ Automático |
| Credenciales de RDS | Posible | ✅ Integración directa |
| Coste | Nivel estándar sin coste de almacenamiento | Por secreto y por llamadas |

Una regla práctica que usan muchos equipos: **Parameter Store para todo, y Secrets Manager para las credenciales de bases de datos y lo que tenga que rotar**.

## Leerlos desde tu código

### Parameter Store con el SDK v3

```bash
npm install @aws-sdk/client-ssm
```

(En Lambda con Node.js, el SDK ya viene incluido.)

```js
// config.mjs
import { SSMClient, GetParametersByPathCommand } from '@aws-sdk/client-ssm'

const ssm = new SSMClient({})
let cache

export async function cargarConfig() {
  if (cache) return cache // ya la teníamos: no volvemos a llamar a AWS

  const entorno = process.env.ENTORNO ?? 'dev'
  const ruta = `/tienda/${entorno}`
  const config = {}
  let NextToken

  // La API devuelve los parámetros por páginas: pedimos hasta que no haya más
  do {
    const respuesta = await ssm.send(new GetParametersByPathCommand({
      Path: ruta,
      WithDecryption: true,
      NextToken
    }))
    for (const p of respuesta.Parameters) {
      // "/tienda/dev/DB_URL" → "DB_URL"
      config[p.Name.replace(`${ruta}/`, '')] = p.Value
    }
    NextToken = respuesta.NextToken
  } while (NextToken)

  cache = config
  return config
}
```

Y en tu Lambda:

```js
import { cargarConfig } from './config.mjs'

export const handler = async (event) => {
  const { STRIPE_SECRET_KEY } = await cargarConfig()
  // ...usar la clave
}
```

La variable `cache` vive **fuera** del handler, así que se lee de AWS una vez por cada entorno de ejecución de la Lambda (en el arranque en frío) y no en cada petición. Más rápido y más barato.

### Secrets Manager con el SDK v3

```js
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager'

const sm = new SecretsManagerClient({})

const { SecretString } = await sm.send(new GetSecretValueCommand({
  SecretId: 'rds!db-1234abcd-...' // el nombre o ARN del secreto
}))

const { username, password } = JSON.parse(SecretString)
```

> Si un secreto rota, la copia en caché se queda vieja. Con secretos que rotan, refresca la caché cada cierto tiempo (por ejemplo, cada 5 minutos) o vuelve a leerlo si la conexión falla por credenciales. AWS también tiene una **extensión de Lambda** ("AWS Parameters and Secrets Lambda Extension") que guarda la caché por ti.

### Contenedores de ECS

En ECS ni siquiera necesitas código: en la definición de tarea, indicas que una variable de entorno sale de un parámetro o secreto, y ECS la inyecta al arrancar el contenedor:

```json
"secrets": [
  { "name": "DB_URL", "valueFrom": "arn:aws:ssm:us-east-1:123456789012:parameter/tienda/prod/DB_URL" }
]
```

Tu app lee `process.env.DB_URL` como siempre. Lo verás en el post de ECS.

## Los permisos

El rol de tu Lambda (o de tu contenedor) necesita permiso para leer **solo sus** parámetros:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["ssm:GetParametersByPath", "ssm:GetParameter"],
      "Resource": [
        "arn:aws:ssm:us-east-1:123456789012:parameter/tienda/prod",
        "arn:aws:ssm:us-east-1:123456789012:parameter/tienda/prod/*"
      ]
    }
  ]
}
```

Hay dos recursos porque `GetParametersByPath` pide permiso sobre la **ruta** (`/tienda/prod`) y `GetParameter`, sobre cada **parámetro** (`/tienda/prod/DB_URL`). Si cifras con la clave por defecto de AWS (`aws/ssm`), no necesitas más; si tu equipo usa una **clave de KMS propia**, añade `kms:Decrypt` sobre esa clave.

Una ventaja enorme frente al `.env`: **CloudTrail** (el registro de auditoría de AWS) guarda **quién leyó qué secreto y cuándo**.

## Tu turno

1. Crea en Parameter Store `/tienda/dev/API_URL` (`String`) y `/tienda/dev/TOKEN` (`SecureString`).
2. Léelos con la CLI, con y sin `--with-decryption`, y compara.
3. Haz que una Lambda lea los dos con `cargarConfig()` y los muestre en los logs (**solo para practicar**: en una app real, nunca escribas un secreto en los logs).
4. Quítale el permiso a la Lambda y mira el error. Vuelve a dárselo solo para `/tienda/dev/*`.
5. Reto: añade una caché con caducidad de 5 minutos a `cargarConfig()`.

## Errores comunes

- **Secretos en el repo**, aunque sea en un archivo "de ejemplo" con valores reales.
- **Secretos escritos en los logs** con un `console.log(config)` de depuración.
- **Leer el parámetro en cada petición**: lento y con riesgo de topar con los límites de la API. Usa caché.
- **Olvidar `WithDecryption: true`** y recibir un texto cifrado.
- **Permisos sobre `*`**: la app de desarrollo no debería poder leer los secretos de producción.
- **Usar Secrets Manager para configuración que no es secreta**: pagas sin necesidad.

## Para profundizar

- [Parameter Store (documentación oficial, en español)](https://docs.aws.amazon.com/es_es/systems-manager/latest/userguide/systems-manager-parameter-store.html)
- [¿Qué es Secrets Manager? (documentación oficial, en inglés)](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html)

En resumen: en producción no hay `.env`: la **configuración** y los **secretos** viven en **Parameter Store** (`String` y `SecureString`, con nombres como `/app/entorno/NOMBRE`) o en **Secrets Manager**, que añade **rotación automática** y es el compañero natural de **RDS**. Léelos desde el código con el **SDK v3** y **caché**, o inyéctalos en ECS con `secrets`. Da permiso **solo a la ruta** de cada entorno y nunca escribas un secreto en los logs.
