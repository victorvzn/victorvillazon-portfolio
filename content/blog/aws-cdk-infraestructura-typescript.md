---
title: 'AWS CDK: tu infraestructura de AWS escrita en TypeScript'
description: 'Qué es AWS CDK y en qué se diferencia de Terraform: crear un proyecto, constructs, stacks y apps, desplegar con bootstrap, synth, diff y deploy, y montar con código la API serverless de API Gateway + Lambda + DynamoDB con permisos mínimos en una línea.'
date: 2026-12-15
series: devops
tags: [AWS, CDK, TypeScript, Infraestructura como código, Avanzado]
draft: true
---

En los posts de este módulo creaste a mano, con la consola, una tabla de DynamoDB, una Lambda, su política de permisos y una API en API Gateway. Fueron bastantes clics. Ahora imagina repetirlo **idéntico** para staging y para producción... y que dentro de tres meses alguien te pregunte qué configuración tenía cada cosa.

En el post de infraestructura como código viste la solución con **Terraform**. Hoy verás la alternativa de AWS que vas a encontrar en muchos equipos que trabajan con JavaScript: **AWS CDK**, donde la infraestructura se escribe en **TypeScript** (o JavaScript, Python, Java...).

> Necesitas Node.js, la AWS CLI configurada con un perfil (post de la AWS CLI) y conocer lo básico de TypeScript (serie de TypeScript).

## ¿Qué es CDK?

**CDK** (*Cloud Development Kit*) es una librería para **describir infraestructura de AWS con un lenguaje de programación**. Por debajo, CDK convierte tu código en una plantilla de **CloudFormation** (el servicio de AWS que crea recursos a partir de una plantilla) y la despliega.

```bash
Tu código TypeScript → cdk synth → plantilla de CloudFormation → cdk deploy → recursos en AWS
```

La gran ventaja frente a escribir la plantilla a mano: CDK trae **valores por defecto sensatos** y **atajos**. Por ejemplo, darle a una Lambda permiso para usar una tabla es **una línea**, y CDK escribe la política mínima por ti.

### ¿CDK o Terraform?

| | AWS CDK | Terraform / OpenTofu |
| --- | --- | --- |
| Lenguaje | TypeScript, JavaScript, Python, Java, C#, Go | HCL (su propio lenguaje) |
| Nubes | Solo AWS | AWS, Google Cloud, Azure y cientos de servicios |
| Estado | Lo guarda CloudFormation en tu cuenta | En un archivo de estado que tienes que guardar tú (por ejemplo, en S3) |
| Lo bueno | Autocompletado, tipos, bucles y funciones de verdad; atajos como `grant` | Un solo estándar para todo; muchísimos ejemplos |
| Encaja si... | Tu equipo es de JavaScript/TypeScript y todo está en AWS | Usáis varias nubes o el equipo ya lo conoce |

Las dos son buenas opciones; lo importante es la idea: **la infraestructura vive en Git y se revisa en pull requests**.

## Tres conceptos

- **Construct**: cada pieza de infraestructura. Una tabla, una Lambda, una API... Puede ser algo simple o un grupo de recursos.
- **Stack**: un conjunto de constructs que se despliegan juntos. Se convierte en una "pila" de CloudFormation.
- **App**: el programa que contiene uno o varios stacks (por ejemplo, uno por entorno).

## Paso 1: crear el proyecto

```bash
mkdir tareas-infra
cd tareas-infra
npx aws-cdk@latest init app --language typescript
```

La carpeta debe estar **vacía**. Se genera esta estructura (resumida):

```bash
tareas-infra/
├── bin/
│   └── tareas-infra.ts          ← la App: crea los stacks
├── lib/
│   └── tareas-infra-stack.ts    ← tu Stack: aquí defines los recursos
├── cdk.json                     ← configuración de CDK
└── package.json
```

Todo lo que necesitas está en una sola dependencia, `aws-cdk-lib`. Para ejecutar el comando `cdk` usaremos `npx cdk`, que toma la versión instalada en el proyecto.

## Paso 2: el código de la Lambda

Crea una carpeta `lambda/` en la raíz del proyecto y copia dentro el `index.mjs` del post de API Gateway + Lambda + DynamoDB (el CRUD de tareas). Lee el nombre de la tabla de `process.env.TABLA`, y eso es justo lo que CDK le va a pasar.

## Paso 3: el stack

Reemplaza el contenido de `lib/tareas-infra-stack.ts`:

```ts
import { Stack, StackProps, RemovalPolicy, CfnOutput, Duration } from 'aws-cdk-lib'
import { Construct } from 'constructs'
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as apigwv2 from 'aws-cdk-lib/aws-apigatewayv2'
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations'

export class TareasInfraStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props)

    // 1. La tabla
    const tabla = new dynamodb.Table(this, 'Tareas', {
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY // solo para practicar: al borrar el stack, se borra la tabla
    })

    // 2. La Lambda
    const funcion = new lambda.Function(this, 'TareasApi', {
      runtime: lambda.Runtime.NODEJS_22_X,
      architecture: lambda.Architecture.ARM_64,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda'),
      timeout: Duration.seconds(10),
      environment: {
        TABLA: tabla.tableName
      }
    })

    // 3. Los permisos: una línea
    tabla.grantReadWriteData(funcion)

    // 4. La API
    const api = new apigwv2.HttpApi(this, 'Api', {
      corsPreflight: {
        allowOrigins: ['http://localhost:5173'],
        allowMethods: [apigwv2.CorsHttpMethod.ANY],
        allowHeaders: ['content-type']
      }
    })

    const integracion = new HttpLambdaIntegration('TareasIntegracion', funcion)

    api.addRoutes({
      path: '/tareas',
      methods: [apigwv2.HttpMethod.GET, apigwv2.HttpMethod.POST],
      integration: integracion
    })

    api.addRoutes({
      path: '/tareas/{id}',
      methods: [apigwv2.HttpMethod.GET, apigwv2.HttpMethod.PATCH, apigwv2.HttpMethod.DELETE],
      integration: integracion
    })

    // 5. Mostrar la URL al terminar el despliegue
    new CfnOutput(this, 'ApiUrl', { value: api.apiEndpoint })
  }
}
```

Compáralo con lo que hiciste a mano:

- **`tabla.tableName`**: no escribes el nombre de la tabla. CDK genera uno único y se lo pasa a la Lambda. Así puedes desplegar el mismo stack varias veces (dev, staging...) sin choques de nombres.
- **`tabla.grantReadWriteData(funcion)`**: sustituye toda la política JSON que escribiste a mano. CDK crea el rol de la Lambda y le da permisos de lectura y escritura **solo sobre esta tabla**.
- **`HttpLambdaIntegration`**: conecta las rutas con la Lambda y le da a API Gateway permiso para invocarla.
- **`CfnOutput`**: muestra un valor (la URL de la API) al terminar.

## Paso 4: desplegar

### Bootstrap (una vez por cuenta y región)

CDK necesita algunos recursos propios en tu cuenta (un bucket para subir el código de las Lambdas, unos roles...). Se crean **una sola vez** por cuenta y región:

```bash
npx cdk bootstrap --profile dev
```

### Ver la plantilla

```bash
npx cdk synth --profile dev
```

Genera la plantilla de CloudFormation (en la carpeta `cdk.out/`) y la muestra. Fíjate en cuántas líneas ha escrito CDK por ti: la política de IAM, el rol, los permisos de invocación...

### Ver qué va a cambiar

```bash
npx cdk diff --profile dev
```

Muestra **qué se va a crear, cambiar o borrar**, sin tocar nada. En un equipo, este es el comando que se mira (o que el pipeline publica en el pull request) **antes** de desplegar. Presta especial atención a los recursos que se **reemplazan** o se **borran**: si es una base de datos, sus datos se irían con ella.

### Desplegar

```bash
npx cdk deploy --profile dev
```

CDK te muestra los cambios de **permisos** de IAM y te pide confirmación. Después, crea todo y al final verás:

```bash
Outputs:
TareasInfraStack.ApiUrl = https://abc123.execute-api.us-east-1.amazonaws.com
```

Prueba el CRUD con `curl` como en el post de API Gateway. **Funciona igual, sin un solo clic.**

## Cambiar algo

Por ejemplo, sube el *timeout* de la Lambda a 15 segundos o añade una variable de entorno. Después:

```bash
npx cdk diff --profile dev     # ¿qué cambiará?
npx cdk deploy --profile dev   # aplicarlo
```

CDK solo cambia lo necesario. Y si cambias el código de `lambda/index.mjs`, `cdk deploy` sube la nueva versión.

> ⚠️ Después de usar CDK, **no cambies esos recursos a mano en la consola**. La próxima vez que despliegues, CDK no sabrá de esos cambios y podría deshacerlos. Si algo cambia, cambia el código.

## Etiquetas y entornos

Recuerda las **etiquetas de costos** del post de costos. Con CDK, se ponen a **todos** los recursos de una vez, en `bin/tareas-infra.ts`:

```ts
#!/usr/bin/env node
import { App, Tags } from 'aws-cdk-lib'
import { TareasInfraStack } from '../lib/tareas-infra-stack'

const app = new App()

const dev = new TareasInfraStack(app, 'Tareas-Dev')
const prod = new TareasInfraStack(app, 'Tareas-Prod')

Tags.of(app).add('proyecto', 'tareas')
Tags.of(dev).add('entorno', 'dev')
Tags.of(prod).add('entorno', 'prod')
```

Ahora hay **dos stacks** con exactamente la misma infraestructura. Despliegas cada uno en su cuenta con su perfil (post de varias cuentas):

```bash
npx cdk deploy Tareas-Dev --profile tienda-dev
npx cdk deploy Tareas-Prod --profile tienda-prod
```

En un proyecto real, para producción no usarías `RemovalPolicy.DESTROY` en la tabla: lo normal es `RETAIN` (si se borra el stack, la tabla se queda) y activar las copias de seguridad.

## Borrar todo

```bash
npx cdk destroy --profile dev
```

Borra todo lo que creó el stack. Al terminar de practicar, es la forma más segura de no dejarte nada encendido: lo que creó CDK, lo borra CDK.

## Tu turno

1. Crea el proyecto, copia la Lambda del CRUD y despliega el stack en tu cuenta.
2. Prueba el CRUD con `curl` usando la URL del `Output`.
3. Abre `cdk.out/` y busca en la plantilla la política de IAM que generó `grantReadWriteData`. Compárala con la que escribiste a mano.
4. Cambia `grantReadWriteData` por `grantReadData`, haz `cdk diff`, despliega y comprueba que el `POST` ahora falla con *AccessDenied*. Vuélvelo a dejar como estaba.
5. Añade las etiquetas `proyecto` y `entorno` y comprueba en la consola que los recursos las tienen.
6. `cdk destroy` al terminar.

## Errores comunes

- **Olvidar `cdk bootstrap`**: el despliegue falla pidiendo que hagas el bootstrap de esa cuenta y región.
- **Desplegar en la cuenta equivocada**: revisa el `--profile` (o `AWS_PROFILE`) antes del `deploy`.
- **Desplegar sin mirar `cdk diff`**, sobre todo si algo se va a **reemplazar** o **borrar**.
- **Cambiar a mano** recursos que gestiona CDK.
- **`RemovalPolicy.DESTROY` en producción** en bases de datos o buckets con datos.
- **Escribir nombres fijos** en los recursos (`tableName: 'tareas'`): impide desplegar el mismo stack dos veces en la misma cuenta. Deja que CDK genere los nombres.

## Para profundizar

- [Guía para desarrolladores de AWS CDK (documentación oficial, en inglés)](https://docs.aws.amazon.com/cdk/v2/guide/home.html)
- [Referencia de la API de aws-cdk-lib (documentación oficial, en inglés)](https://docs.aws.amazon.com/cdk/api/v2/docs/aws-construct-library.html)

En resumen: **AWS CDK** describe tu infraestructura en **TypeScript** y la despliega a través de **CloudFormation**. Una **App** contiene **Stacks**, y cada stack, **Constructs** (tabla, Lambda, API...). Los atajos como **`grantReadWriteData`** escriben las políticas mínimas por ti. El ciclo es **`bootstrap`** (una vez), **`synth`**, **`diff`** (siempre antes de desplegar), **`deploy`** y **`destroy`**. La infraestructura vive en Git, se revisa en pull requests y se replica idéntica en cada entorno.
