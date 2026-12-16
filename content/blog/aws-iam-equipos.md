---
title: 'AWS IAM para equipos: usuarios, roles y políticas sin miedo'
description: 'Qué es IAM y por qué nadie del equipo usa la cuenta root: identidades, roles, políticas en JSON (Effect, Action, Resource, Condition), el principio de mínimo privilegio, IAM Identity Center para dar acceso al equipo y cómo depurar un AccessDenied.'
date: 2026-12-16
series: devops
tags: [AWS, IAM, Seguridad, DevOps, Intermedio]
draft: false
---

Tu primer día en un equipo que trabaja con AWS, alguien te dice: "Te he dado acceso a la cuenta de desarrollo con el rol de *developer*". Al rato intentas ver una tabla de la base de datos y aparece un mensaje rojo: **AccessDenied**.

Todo eso es **IAM** (*Identity and Access Management*), el servicio que decide **quién** puede hacer **qué** en AWS. No es el servicio más vistoso, pero lo vas a tocar desde el primer día, y entenderlo te ahorra muchas horas de "¿por qué no me deja?".

> Este post continúa el de crear tu cuenta de AWS de forma segura. Allí creaste tu usuario con IAM Identity Center; aquí entenderás qué pasó por debajo.

## La pregunta que IAM responde

Cada vez que haces algo en AWS (abrir un bucket en la consola, ejecutar un comando de la CLI, que una Lambda lea una tabla), AWS se hace tres preguntas:

1. **¿Quién eres?** Es la *autenticación*: usuario y contraseña, MFA, credenciales temporales...
2. **¿Qué quieres hacer?** Una **acción**, como `s3:GetObject` (leer un archivo de S3) o `dynamodb:PutItem` (guardar un registro en DynamoDB).
3. **¿Sobre qué?** Un **recurso**, como el bucket `fotos-produccion` o la tabla `tareas`.

Con eso, IAM revisa las **políticas** (las reglas escritas) y responde **sí** o **no**. Es la *autorización*.

La regla más importante: **por defecto, todo está prohibido**. Si ninguna política dice "sí", la respuesta es "no".

## Las piezas de IAM

| Pieza | Qué es | Ejemplo |
| --- | --- | --- |
| **Usuario raíz** (*root*) | El dueño de la cuenta, con poder absoluto | El email con el que se creó la cuenta |
| **Usuario de IAM** | Una identidad con credenciales **permanentes** | Un usuario antiguo con contraseña y *access keys* |
| **Grupo** | Un conjunto de usuarios que comparten permisos | `developers`, `qa` |
| **Rol** | Una identidad **sin contraseña** que alguien "se pone" durante un rato | `developer`, el rol de una Lambda |
| **Política** | Un documento JSON con permisos | "Puede leer el bucket `fotos`" |

La diferencia entre **usuario** y **rol** es la clave de todo lo que viene:

- Un **usuario de IAM** es como una **llave tuya**: la llevas siempre encima y no caduca. Si la pierdes (si se filtran tus *access keys*), quien la encuentre entra cuando quiera.
- Un **rol** es como la **tarjeta de visitante** de una oficina: te la dan en recepción, sirve unas horas y caduca sola. Cuando "asumes" un rol, AWS te da **credenciales temporales**.

Hoy, la buena práctica es que **las personas y las máquinas usen roles**, no usuarios con claves permanentes.

## Cómo es una política

Las políticas se escriben en JSON. Esta permite leer y subir archivos a un bucket concreto:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "LeerYSubirFotos",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::fotos-mi-app-dev/*"
    }
  ]
}
```

Se lee de arriba abajo:

- **`Version`**: la versión del lenguaje de políticas. Siempre `"2012-10-17"`; no es una fecha que debas cambiar.
- **`Statement`**: la lista de reglas. Una política puede tener varias.
- **`Sid`**: un nombre opcional para la regla, para que se entienda.
- **`Effect`**: `Allow` (permitir) o `Deny` (denegar).
- **`Action`**: qué se puede hacer. El formato es `servicio:Acción`.
- **`Resource`**: sobre qué. Se escribe como un **ARN**.

### ¿Qué es un ARN?

Un **ARN** (*Amazon Resource Name*) es el "DNI" de cada recurso de AWS. Tiene este formato:

```bash
arn:aws:servicio:región:id-de-cuenta:recurso
```

Algunos ejemplos:

```bash
arn:aws:s3:::fotos-mi-app-dev/*                                  # todos los archivos de un bucket
arn:aws:dynamodb:us-east-1:123456789012:table/tareas             # una tabla de DynamoDB
arn:aws:lambda:us-east-1:123456789012:function:saludo-api        # una función Lambda
```

S3 no lleva región ni cuenta porque los nombres de bucket son únicos en todo el mundo.

### Condiciones

Con **`Condition`** afinas cuándo se aplica una regla. Esta solo permite actuar sobre recursos etiquetados con `proyecto = tienda`:

```json
{
  "Effect": "Allow",
  "Action": ["ec2:StartInstances", "ec2:StopInstances"],
  "Resource": "*",
  "Condition": {
    "StringEquals": { "aws:ResourceTag/proyecto": "tienda" }
  }
}
```

### Cómo decide AWS cuando hay varias políticas

Una persona puede tener varias políticas a la vez. AWS las junta y aplica tres reglas, en este orden:

1. Si **alguna** dice `Deny` para esa acción → **no**. Un `Deny` explícito gana siempre.
2. Si alguna dice `Allow` → **sí**.
3. Si ninguna dice nada → **no** (el "no" por defecto).

## Tipos de políticas que verás

- **Administradas por AWS**: políticas ya hechas, como `AdministratorAccess`, `ReadOnlyAccess` o `AmazonS3ReadOnlyAccess`. Cómodas, pero suelen dar más permisos de los necesarios.
- **Administradas por el cliente**: las que escribe tu equipo, reutilizables.
- **En línea** (*inline*): pegadas a un solo usuario o rol. Úsalas poco: cuesta encontrarlas después.
- **Basadas en recursos**: van en el propio recurso, no en la persona. La **política de bucket** del post de S3 era una de estas: decía quién podía leer ese bucket.

## El principio de mínimo privilegio

**Da solo los permisos necesarios para hacer el trabajo, y nada más.**

Suena obvio, pero lo fácil es poner `AdministratorAccess` a todo el mundo "para que no se queje". El problema llega cuando:

- alguien borra la base de datos de producción por error, creyendo que estaba en desarrollo;
- se filtran unas credenciales con permisos de administrador;
- un script con un bug hace `delete` en el bucket equivocado.

Con permisos mínimos, el error se queda en un `AccessDenied` en vez de en un incidente.

Una forma práctica de hacerlo en un equipo:

| Rol | En desarrollo | En producción |
| --- | --- | --- |
| Developer | Casi todo (para experimentar) | Solo lectura |
| QA | Lectura y ejecutar pruebas | Solo lectura |
| DevOps / plataforma | Administrador | Administrador, con MFA |
| Pipeline de CI/CD | Desplegar | Desplegar |

## Roles para las máquinas

No solo las personas necesitan permisos: tu código también. Una Lambda que guarda datos en DynamoDB necesita permiso para `dynamodb:PutItem`.

El error clásico es crear unas *access keys* y meterlas en las variables de entorno de la Lambda. **No hace falta**: cada Lambda tiene un **rol de ejecución**, y AWS le da credenciales temporales automáticamente. El SDK de AWS las encuentra solo.

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'

// Sin claves: el SDK usa las credenciales del rol de la Lambda
const cliente = new DynamoDBClient({})
```

Lo mismo pasa con EC2, ECS y GitHub Actions (lo verás en el post de desplegar con OIDC): **roles, no claves**.

Para que un rol pueda "ponérselo" alguien, el rol tiene una **política de confianza** (*trust policy*) que dice quién puede asumirlo. La de una Lambda es así:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Service": "lambda.amazonaws.com" },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Se lee: "el servicio Lambda puede asumir este rol". Un rol tiene, por tanto, **dos** políticas: la de **confianza** (quién puede ponérselo) y la de **permisos** (qué puede hacer una vez puesto).

## Dar acceso al equipo: IAM Identity Center

En un equipo no se crea un usuario de IAM por persona. Se usa **IAM Identity Center** (el antiguo *AWS SSO*):

1. Cada persona tiene **un usuario** en Identity Center (o entra con el login de la empresa: Google Workspace, Microsoft Entra ID, Okta...).
2. Se crean **conjuntos de permisos** (*permission sets*), por ejemplo `Developer` o `ReadOnly`. Por debajo, cada uno se convierte en un **rol** en cada cuenta.
3. Se asigna: "el grupo `developers` tiene `Developer` en la cuenta de desarrollo y `ReadOnly` en la de producción".

Cada persona entra por su **portal de acceso** (`https://d-xxxxxxxxxx.awsapps.com/start`), elige cuenta y rol, y recibe credenciales temporales. Cuando alguien deja la empresa, se desactiva **un** usuario y pierde el acceso a todo.

## Depurar un AccessDenied

Tarde o temprano verás algo así:

```bash
An error occurred (AccessDeniedException) when calling the PutItem operation:
User: arn:aws:sts::123456789012:assumed-role/Developer/ana is not authorized to perform:
dynamodb:PutItem on resource: arn:aws:dynamodb:us-east-1:123456789012:table/tareas
```

El mensaje te dice **todo** lo que necesitas:

- **Quién**: el rol `Developer`, usado por `ana`.
- **Qué**: `dynamodb:PutItem`.
- **Sobre qué**: la tabla `tareas`.

Pasos para resolverlo:

1. Comprueba **con qué identidad** estás trabajando: `aws sts get-caller-identity`. Muchas veces estás en otra cuenta o en otro rol.
2. Mira la **región** del recurso: un ARN de `us-east-1` no es el mismo recurso que uno de `sa-east-1`.
3. Revisa las políticas del rol en la consola de **IAM** → **Roles**.
4. Usa el **simulador de políticas** de IAM para probar "¿puede este rol hacer esta acción sobre este recurso?" sin tocar nada.
5. Si tienes que pedir un permiso, pásale a quien lo gestione el **mensaje de error completo**: tiene la acción y el recurso exactos.

## Tu turno

1. Entra en la consola de **IAM** → **Roles** y busca el rol de ejecución de la Lambda que creaste en el post de Lambda. Abre sus políticas y lee qué permite.
2. Escribe una política que permita **solo leer** (`s3:GetObject`) los archivos de un bucket tuyo. Pruébala en el **simulador de políticas**.
3. En IAM Identity Center, crea un conjunto de permisos `SoloLectura` con la política administrada `ReadOnlyAccess`, asígnatelo y entra con él. Intenta borrar algo y lee el error.
4. Ejecuta `aws sts get-caller-identity` con cada perfil que tengas configurado y compara los ARN.

## Errores comunes

- **Usar el usuario raíz** para el trabajo diario.
- **`AdministratorAccess` para todo el mundo** "porque es más rápido".
- **Poner *access keys* en el código o en variables de entorno** de una Lambda o un contenedor. Usa su rol.
- **`"Resource": "*"`** cuando sabes exactamente qué recurso es.
- **Confundir la política de confianza con la de permisos** de un rol: si el error dice que no puedes *asumir* el rol, el problema está en la de confianza.
- **Olvidar el `/*`** en S3: `arn:aws:s3:::mi-bucket` es el bucket (para listarlo) y `arn:aws:s3:::mi-bucket/*` son sus archivos (para leerlos o subirlos).

## Para profundizar

- [Prácticas recomendadas de seguridad en IAM (documentación oficial, en español)](https://docs.aws.amazon.com/es_es/IAM/latest/UserGuide/best-practices.html)
- [Lógica de evaluación de políticas (documentación oficial, en inglés)](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html)

En resumen: **IAM** decide **quién** puede hacer **qué acción** sobre **qué recurso**. Todo está **prohibido por defecto**, un **`Deny` explícito gana siempre** y los permisos se escriben en **políticas JSON** con `Effect`, `Action`, `Resource` y, opcionalmente, `Condition`. Las personas entran con **IAM Identity Center** y las máquinas usan **roles** con credenciales temporales, nunca *access keys* en el código. Y siempre, **mínimo privilegio**.
