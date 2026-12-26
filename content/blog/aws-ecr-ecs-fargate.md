---
title: 'De Docker a producción en AWS: ECR y ECS Fargate paso a paso'
description: 'Cómo llevar tu imagen de Docker a AWS: subirla a ECR, qué son el clúster, la definición de tarea y el servicio de ECS, Fargate sin servidores, el rol de ejecución vs el rol de tarea, logs, secretos, un balanceador de carga con health check y cómo desplegar una versión nueva.'
date: 2026-12-26
series: devops
tags: [AWS, ECS, Docker, Contenedores, DevOps, Avanzado]
draft: false
---

En la serie de Docker empaquetaste tu API de Node.js en una **imagen**: funciona igual en tu ordenador que en el de tus compañeros. La pregunta natural es: ¿cómo la pongo en producción?

En AWS, la respuesta más habitual en los equipos es **ECS con Fargate**. Es lo que hay detrás de muchísimas APIs y backends: no son funciones Lambda, sino **contenedores que están siempre encendidos**.

> Necesitas una imagen de Docker de una API (la del post de Dockerfile para Node.js vale), la AWS CLI configurada y haber leído los posts de IAM y de secretos.

## Las piezas

| Pieza | Qué es | Analogía |
| --- | --- | --- |
| **ECR** (*Elastic Container Registry*) | Un almacén privado de imágenes de Docker | Docker Hub, pero tuyo y dentro de AWS |
| **ECS** (*Elastic Container Service*) | El servicio que ejecuta y vigila contenedores | El encargado que arranca tus contenedores y los reinicia si fallan |
| **Fargate** | Un modo de ECS en el que **no gestionas servidores** | Pagas por la CPU y la memoria del contenedor, no por máquinas |
| **Clúster** | Una agrupación lógica de servicios | La "carpeta" de tus servicios de un entorno |
| **Definición de tarea** | La receta: qué imagen, cuánta CPU y memoria, puertos, variables | Un `docker-compose.yml` para AWS |
| **Tarea** | Un contenedor (o grupo de contenedores) en ejecución | Un `docker run` |
| **Servicio** | Mantiene **N tareas** siempre funcionando | "Quiero siempre 2 copias de mi API" |

La otra opción de ECS es usar instancias **EC2** que gestionas tú (más control, más trabajo). Con **Fargate**, AWS pone la máquina.

## Paso 1: subir la imagen a ECR

### Crear el repositorio

```bash
aws ecr create-repository --repository-name tienda-api --region us-east-1
```

La respuesta incluye la **URI del repositorio**, con este formato:

```bash
123456789012.dkr.ecr.us-east-1.amazonaws.com/tienda-api
```

### Iniciar sesión en ECR con Docker

```bash
aws ecr get-login-password --region us-east-1 \
  | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com
```

`get-login-password` pide a AWS una contraseña temporal (válida unas horas) y se la pasa a `docker login`. El usuario siempre es `AWS`.

### Construir, etiquetar y subir

```bash
docker build --platform linux/amd64 -t tienda-api .
docker tag tienda-api:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/tienda-api:1.0.0
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/tienda-api:1.0.0
```

> **`--platform linux/amd64`**: si tienes un Mac con chip Apple (ARM), tu imagen se construye para ARM por defecto. Si la tarea de Fargate es `X86_64` y la imagen es ARM, el contenedor no arrancará (`exec format error`). Construye para la arquitectura que vayas a usar en ECS. (Fargate también admite ARM64, que es algo más barato: en ese caso, `--platform linux/arm64`.)

Usa **etiquetas con versión** (`1.0.0`, o el hash del commit) en vez de solo `latest`: así sabes exactamente qué versión está en producción y puedes volver atrás.

## Paso 2: los dos roles (no los confundas)

Una tarea de ECS usa **dos** roles distintos, y confundirlos es el error número uno:

| Rol | Quién lo usa | Para qué | Ejemplo de permisos |
| --- | --- | --- | --- |
| **Rol de ejecución de tareas** (*task execution role*) | **ECS**, para preparar el contenedor | Descargar la imagen de ECR, enviar logs a CloudWatch, leer los secretos que se inyectan | `AmazonECSTaskExecutionRolePolicy` |
| **Rol de tarea** (*task role*) | **Tu código**, dentro del contenedor | Lo que haga tu app: leer de S3, escribir en DynamoDB, enviar a SQS... | Una política mínima tuya |

La consola de ECS puede crear el rol de ejecución por ti (`ecsTaskExecutionRole`). El rol de tarea lo creas tú con los permisos que necesite tu app, igual que el rol de una Lambda.

## Paso 3: la definición de tarea

En la consola: **ECS** → **Definiciones de tareas** → **Crear nueva definición de tarea**. Por debajo, todo se guarda como un JSON parecido a este:

```json
{
  "family": "tienda-api",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "256",
  "memory": "512",
  "runtimePlatform": { "cpuArchitecture": "X86_64", "operatingSystemFamily": "LINUX" },
  "executionRoleArn": "arn:aws:iam::123456789012:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::123456789012:role/tienda-api-task",
  "containerDefinitions": [
    {
      "name": "api",
      "image": "123456789012.dkr.ecr.us-east-1.amazonaws.com/tienda-api:1.0.0",
      "essential": true,
      "portMappings": [{ "containerPort": 3000, "protocol": "tcp" }],
      "environment": [
        { "name": "NODE_ENV", "value": "production" },
        { "name": "PORT", "value": "3000" }
      ],
      "secrets": [
        { "name": "DB_URL", "valueFrom": "arn:aws:ssm:us-east-1:123456789012:parameter/tienda/prod/DB_URL" }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/tienda-api",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "api",
          "awslogs-create-group": "true"
        }
      }
    }
  ]
}
```

Lo importante:

- **`cpu` y `memory`**: `256` es un cuarto de vCPU y `512` son 512 MB. Fargate solo admite ciertas combinaciones; para una API pequeña, esta vale.
- **`environment`**: variables normales.
- **`secrets`**: variables que ECS lee de **Parameter Store** o **Secrets Manager** al arrancar (lo viste en el post de secretos). Tu código usa `process.env.DB_URL` y no sabe de dónde viene.
- **`logConfiguration`**: todo lo que tu app escribe con `console.log` va a **CloudWatch Logs**, al grupo `/ecs/tienda-api`.

Cada vez que cambias algo (por ejemplo, la imagen), se crea una **revisión** nueva: `tienda-api:1`, `tienda-api:2`...

## Paso 4: el balanceador de carga

Tu servicio tendrá varias tareas, y cada una tiene su propia IP que cambia en cada despliegue. Necesitas una dirección fija que reparta el tráfico: un **Application Load Balancer** (**ALB**).

```bash
Usuario → ALB (una URL fija, HTTPS) → Tarea 1 / Tarea 2 / ...
```

El ALB hace además una **comprobación de estado** (*health check*): cada pocos segundos llama a una ruta de tu API, por ejemplo `/health`. Si una tarea no responde con un `200`, deja de enviarle tráfico y ECS la reemplaza. Añade esa ruta a tu API:

```js
app.get('/health', (req, res) => {
  res.json({ ok: true })
})
```

## Paso 5: el clúster y el servicio

1. **ECS** → **Clústeres** → **Crear clúster** → nombre `tienda-dev`, infraestructura **AWS Fargate**.
2. Dentro del clúster → **Servicios** → **Crear**:
   - **Definición de tarea**: `tienda-api`, la última revisión.
   - **Nombre del servicio**: `tienda-api`.
   - **Tareas deseadas**: `2` (si una falla, la otra sigue atendiendo).
   - **Redes**: la VPC y sus subredes. Para practicar, puedes usar subredes públicas con **IP pública activada** (la tarea necesita llegar a internet para descargar la imagen de ECR). En producción, las tareas van en subredes **privadas**.
   - **Grupo de seguridad**: que permita el puerto `3000` **solo desde el grupo de seguridad del balanceador**.
   - **Balanceo de carga**: crea un **Application Load Balancer** nuevo, con un **grupo de destino** en el puerto `3000` y **ruta de comprobación de estado** `/health`.
3. **Crear**.

En unos minutos, el servicio mostrará 2 tareas **En ejecución**, y el balanceador tendrá un **nombre DNS** como `tienda-alb-123456.us-east-1.elb.amazonaws.com`. Ábrelo: tu API, en AWS.

Para HTTPS y tu dominio, añade al ALB un *listener* en el puerto 443 con un certificado de **ACM** (en la misma región que el balanceador) y un registro en **Route 53**, como hiciste con CloudFront.

## Desplegar una versión nueva

1. Construye y sube la imagen con una etiqueta nueva (`1.0.1`).
2. Crea una revisión nueva de la definición de tarea con esa imagen.
3. Actualiza el servicio para usar la nueva revisión:

```bash
aws ecs update-service --cluster tienda-dev --service tienda-api --task-definition tienda-api:2
```

ECS hace un **despliegue progresivo** (*rolling update*): arranca tareas nuevas, espera a que pasen el health check, les envía tráfico y solo entonces para las viejas. **Sin caída del servicio.** Si las nuevas no arrancan, puedes activar el **disyuntor de despliegue** (*deployment circuit breaker*) para que ECS vuelva solo a la versión anterior.

En el post de GitHub Actions con OIDC verás cómo automatizar estos tres pasos en cada `push`.

## Ver qué pasa

- **Logs**: CloudWatch → grupo `/ecs/tienda-api`, o desde la terminal: `aws logs tail /ecs/tienda-api --follow`.
- **Tareas detenidas**: en el servicio → pestaña **Tareas** → filtro **Detenidas**. El **motivo de detención** te dice por qué murió (no pudo descargar la imagen, falló el health check, se quedó sin memoria...).
- **Escalado automático**: puedes configurar el servicio para que añada tareas cuando la CPU pase, por ejemplo, del 70 %.

## Cuánto cuesta

Fargate cobra por **vCPU y GB de memoria por segundo** mientras las tareas están encendidas, **las 24 horas**. A eso súmale el **balanceador de carga** (tiene un coste fijo por hora, aunque no reciba tráfico), las **IPv4 públicas** y, si usas subredes privadas, el **NAT Gateway**, que es de lo más caro para un proyecto pequeño. Para practicar, revisa los precios y **borra todo al terminar**: el servicio, el balanceador y el grupo de destino.

¿Lambda o ECS? Lambda para tráfico irregular y tareas cortas; ECS para tráfico constante, procesos largos, WebSockets o cuando ya tienes la app en Docker.

## Tu turno

1. Sube la imagen de tu API a ECR con la etiqueta `1.0.0`.
2. Crea la definición de tarea con un rol de ejecución, una variable de entorno y los logs en CloudWatch.
3. Crea el clúster y un servicio con 2 tareas detrás de un ALB, con health check en `/health`.
4. Cambia el mensaje de una ruta, sube `1.0.1` y despliégala con `update-service`. Mientras, llama a la API en bucle y comprueba que no deja de responder.
5. Para una de las tareas a mano y mira cómo ECS arranca otra.
6. **Borra** el servicio, el balanceador, el grupo de destino y el clúster al terminar.

## Errores comunes

- **`CannotPullContainerError`**: la tarea no puede descargar la imagen. Falta el rol de ejecución, la URI está mal, o la tarea no tiene salida a internet (sin IP pública ni NAT).
- **`exec format error`**: la imagen es de otra arquitectura (ARM vs x86). Usa `--platform`.
- **Las tareas arrancan y mueren en bucle**: mira los logs y el motivo de detención. Suele ser el health check (la ruta no existe o la app escucha en otro puerto) o una variable de entorno que falta.
- **Confundir rol de ejecución y rol de tarea**: si tu **código** no puede leer S3, el problema está en el **rol de tarea**.
- **La app escucha en `localhost`**: dentro del contenedor debe escuchar en `0.0.0.0`.
- **Dejar el balanceador encendido** después de practicar.

## Para profundizar

- [Primeros pasos con ECS y Fargate (documentación oficial, en inglés)](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started-fargate.html)
- [Subir una imagen de Docker a ECR (documentación oficial, en inglés)](https://docs.aws.amazon.com/AmazonECR/latest/userguide/docker-push-ecr-image.html)

En resumen: sube tu imagen a **ECR** con una etiqueta de versión y ejecútala con **ECS en Fargate**, sin gestionar servidores. La **definición de tarea** es la receta (imagen, CPU, memoria, variables, `secrets`, logs), el **servicio** mantiene N tareas vivas detrás de un **ALB** con **health check**, y un **despliegue progresivo** cambia de versión sin caídas. No confundas el **rol de ejecución** (para ECS) con el **rol de tarea** (para tu código), y borra todo al practicar: Fargate y el balanceador cobran por hora.
