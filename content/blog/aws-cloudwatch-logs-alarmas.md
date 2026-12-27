---
title: 'CloudWatch: logs, métricas y alarmas para saber qué pasa en producción'
description: 'Cómo depurar en AWS con CloudWatch: grupos y flujos de logs, logs en JSON desde Node.js, consultas con Logs Insights, aws logs tail, las métricas de Lambda, alarmas que te avisan por email con SNS y cuánto tiempo guardar los logs.'
date: 2026-12-27
series: devops
tags: [AWS, CloudWatch, Observabilidad, Logs, Intermedio]
draft: false
---

Son las 10 de la mañana y alguien escribe en el canal del equipo: "la API está fallando". En tu ordenador todo funciona. ¿Por dónde empiezas?

En AWS, casi siempre por **CloudWatch**: el servicio donde terminan los **logs** de tus Lambdas y contenedores, las **métricas** de todos los servicios y las **alarmas** que te avisan antes de que te avise un usuario.

> Este post aplica a AWS lo que viste en el post de logs en producción. Usaremos la Lambda del post de API Gateway + DynamoDB, pero todo vale igual para ECS.

## Las tres piezas

| Pieza | Qué es | Ejemplo |
| --- | --- | --- |
| **Logs** | Los mensajes que escribe tu código | `Error: la tarea 42 no existe` |
| **Métricas** | Números a lo largo del tiempo | Invocaciones por minuto, errores, duración |
| **Alarmas** | Reglas sobre una métrica que te avisan | "Si hay más de 5 errores en 5 minutos, envíame un email" |

## Logs: grupos y flujos

Cuando haces `console.log` en una Lambda, el mensaje llega a **CloudWatch Logs** y se organiza así:

- **Grupo de logs** (*log group*): uno por aplicación. Para una Lambda se llama `/aws/lambda/<nombre-de-la-función>`; para ECS, el que pusiste en la definición de tarea, como `/ecs/tienda-api`.
- **Flujo de logs** (*log stream*): una secuencia dentro del grupo. En Lambda, hay uno por **entorno de ejecución**; en ECS, uno por **tarea**.

Por eso, buscar un error abriendo flujos uno a uno es desesperante. Hay formas mucho mejores.

### Seguir los logs desde la terminal

```bash
aws logs tail /aws/lambda/tareas-api --follow
```

Muestra los logs de **todos** los flujos del grupo, y con `--follow` sigue mostrando los nuevos en directo. Otras opciones útiles:

```bash
aws logs tail /aws/lambda/tareas-api --since 1h                    # la última hora
aws logs tail /aws/lambda/tareas-api --since 30m --filter-pattern ERROR   # solo líneas con ERROR
```

En la consola tienes lo mismo con **Live Tail**.

### Lo que Lambda escribe por ti

Además de tus mensajes, cada invocación deja unas líneas propias. La más útil es `REPORT`:

```bash
REPORT RequestId: 3f2a...  Duration: 112.45 ms  Billed Duration: 113 ms
Memory Size: 128 MB  Max Memory Used: 82 MB  Init Duration: 412.03 ms
```

- **Duration**: cuánto tardó tu código.
- **Max Memory Used**: si se acerca a **Memory Size**, súbele la memoria.
- **Init Duration**: solo aparece en los **arranques en frío**; es lo que tardó en preparar el entorno.

## Escribe logs que se puedan buscar

Compara estos dos logs:

```js
console.log('Error al crear la tarea del usuario ' + usuarioId)
```

```js
console.log(JSON.stringify({
  nivel: 'error',
  mensaje: 'Error al crear la tarea',
  usuarioId,
  ruta: event.routeKey,
  error: error.message
}))
```

El segundo es un **log estructurado** en JSON. CloudWatch detecta los campos automáticamente, y podrás buscar "todos los errores del usuario 42" o "contar errores por ruta" sin pelearte con el texto.

Un pequeño ayudante para no repetir:

```js
// log.mjs
function escribir(nivel, mensaje, datos = {}) {
  console.log(JSON.stringify({ nivel, mensaje, ...datos, hora: new Date().toISOString() }))
}

export const log = {
  info: (mensaje, datos) => escribir('info', mensaje, datos),
  aviso: (mensaje, datos) => escribir('aviso', mensaje, datos),
  error: (mensaje, datos) => escribir('error', mensaje, datos)
}
```

```js
import { log } from './log.mjs'

log.info('Tarea creada', { tareaId: tarea.id, usuarioId })
log.error('Fallo al guardar en DynamoDB', { error: error.message, tabla: TABLA })
```

> Lambda también puede escribir **sus propios** logs en JSON: en **Configuración** → **Herramientas de supervisión y operaciones** → **Configuración de registro**, elige el formato **JSON**. Así, las líneas de Lambda (como `REPORT`) también salen estructuradas.

Y lo de siempre: **nunca escribas en los logs contraseñas, tokens ni datos personales** (emails completos, documentos de identidad, tarjetas).

## Logs Insights: buscar como un detective

**CloudWatch** → **Logs Insights**. Eliges uno o varios grupos de logs, un rango de tiempo y escribes una consulta:

```bash
fields @timestamp, @message
| filter nivel = "error"
| sort @timestamp desc
| limit 50
```

- **`fields`**: qué columnas mostrar (`@timestamp` y `@message` existen siempre).
- **`filter`**: qué líneas quedarse. Con logs en JSON, puedes usar directamente los campos (`nivel`, `usuarioId`...).
- **`sort`** y **`limit`**: orden y cantidad.

Algunas consultas que te salvarán más de una mañana:

```bash
# Errores por ruta en la última hora
filter nivel = "error"
| stats count(*) as errores by ruta
| sort errores desc
```

```bash
# Las 10 invocaciones de Lambda más lentas
filter @type = "REPORT"
| fields @requestId, @duration, @maxMemoryUsed
| sort @duration desc
| limit 10
```

```bash
# Buscar texto en logs que no son JSON
fields @timestamp, @message
| filter @message like /timeout/
| sort @timestamp desc
```

Logs Insights cobra por GB **analizado**: elige el rango de tiempo más corto que te sirva.

## Métricas

Muchos servicios publican métricas en CloudWatch **automáticamente**, sin que hagas nada. Las de Lambda:

| Métrica | Qué cuenta |
| --- | --- |
| `Invocations` | Cuántas veces se ejecutó |
| `Errors` | Cuántas terminaron con error (una excepción sin capturar o un *timeout*) |
| `Duration` | Cuánto tardó (media, máximo, percentiles) |
| `Throttles` | Cuántas se rechazaron por superar el límite de concurrencia |

Las ves en la propia Lambda → pestaña **Supervisar**, o en **CloudWatch** → **Métricas**. API Gateway publica las suyas (`4xx`, `5xx`, `Latency`), igual que ECS (`CPUUtilization`, `MemoryUtilization`), RDS y DynamoDB.

> Ojo: si tu Lambda **captura** el error y devuelve un `500` (como en el post de API Gateway), Lambda **no** lo cuenta en `Errors`, porque la función terminó bien. Esos fallos los verás en la métrica `5xx` de **API Gateway**, o creando una métrica a partir de tus logs (abajo).

### Métricas a partir de tus logs

Con un **filtro de métricas** conviertes líneas de log en una métrica. En el grupo de logs → **Filtros de métricas** → **Crear filtro de métricas**, con el patrón:

```bash
{ $.nivel = "error" }
```

Cada línea JSON con `"nivel": "error"` suma 1 a tu métrica, por ejemplo `ErroresTareasApi`. Y sobre ella, puedes crear una alarma.

## Alarmas: que te avise CloudWatch, no un usuario

### Paso 1: un tema de SNS

**SNS** (*Simple Notification Service*) envía notificaciones. Crea un **tema** (*topic*) y suscribe tu email:

```bash
aws sns create-topic --name alertas-tienda
aws sns subscribe --topic-arn arn:aws:sns:us-east-1:123456789012:alertas-tienda \
  --protocol email --notification-endpoint tu@email.com
```

Confirma la suscripción en el email que te llega.

### Paso 2: la alarma

**CloudWatch** → **Alarmas** → **Crear alarma**:

1. **Métrica**: Lambda → Por nombre de función → `tareas-api` → `Errors`.
2. **Estadística**: Suma. **Periodo**: 5 minutos.
3. **Condición**: mayor o igual que `5`.
4. **Acción**: cuando pase al estado **En alarma**, notificar al tema `alertas-tienda`.
5. Nombre: `tareas-api-errores`.

Una alarma tiene tres estados: **OK**, **En alarma** y **Datos insuficientes** (no hay datos todavía, por ejemplo si la función no se ha llamado). Puedes enviar también un aviso cuando vuelve a **OK**, para saber que el problema se resolvió.

Alarmas que casi todos los equipos tienen:

- Errores de la Lambda o `5xx` del API Gateway / balanceador por encima de un umbral.
- Duración (percentil 95 o 99) por encima de lo normal.
- CPU o memoria de ECS por encima del 80 %.
- Espacio libre de RDS por debajo de un mínimo.

Y una regla de oro: **cada alarma debe significar "alguien tiene que hacer algo"**. Si suenan tanto que el equipo las ignora, no sirven.

## Cuánto tiempo guardar los logs

Por defecto, los grupos de logs se guardan **para siempre** (*Never expire*), y CloudWatch cobra por GB almacenado. En unos meses, una app con muchos logs puede costar más en logs que en Lambda.

Pon una **retención** a cada grupo:

```bash
aws logs put-retention-policy --log-group-name /aws/lambda/tareas-api --retention-in-days 30
```

Algo habitual: 7 a 14 días en desarrollo, 30 a 90 en producción (o lo que pidan las normas de tu empresa).

## Tu turno

1. Añade el ayudante `log` a tu Lambda y haz que escriba un log en JSON en cada petición, con la ruta y el resultado.
2. Sigue los logs con `aws logs tail --follow` mientras haces peticiones con `curl`.
3. En Logs Insights, cuenta las peticiones por `ruta` de la última hora.
4. Fuerza un error (por ejemplo, quita un permiso de DynamoDB) y crea una alarma que te envíe un email con 1 error en 5 minutos. Comprueba que llega.
5. Pon una retención de 14 días a los grupos de logs de tus prácticas.

## Errores comunes

- **Buscar errores abriendo flujos uno a uno.** Usa `aws logs tail` o Logs Insights.
- **Logs de texto libre** imposibles de filtrar. Escribe JSON.
- **Secretos o datos personales en los logs.**
- **Esperar que `Errors` cuente los 500 que tú devuelves**: solo cuenta las ejecuciones que fallan. Mira la métrica de API Gateway o crea un filtro de métricas.
- **Alarmas sin acción** (nadie se entera) o **demasiadas alarmas** (nadie hace caso).
- **No poner retención** y pagar por logs de hace dos años.
- **No confirmar la suscripción** de SNS: la alarma salta, pero el email nunca llega.

## Para profundizar

- [Sintaxis de consultas de CloudWatch Logs Insights (documentación oficial, en inglés)](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html)
- [Usar alarmas de CloudWatch (documentación oficial, en español)](https://docs.aws.amazon.com/es_es/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html)

En resumen: **CloudWatch** reúne **logs**, **métricas** y **alarmas**. Los logs de tus Lambdas y contenedores van a **grupos de logs**; síguelos con **`aws logs tail`** y búscalos con **Logs Insights**, mucho mejor si los escribes en **JSON**. Los servicios publican **métricas** solos (`Invocations`, `Errors`, `Duration`...), y sobre ellas creas **alarmas** que avisan por **SNS**. Y no olvides poner **retención** a los logs.
