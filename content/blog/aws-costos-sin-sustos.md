---
title: 'Costos en AWS: cómo no recibir una factura sorpresa'
description: 'Cómo cobra AWS y qué servicios dan más sustos (NAT Gateway, balanceadores, IPv4 públicas, RDS olvidadas, logs sin caducidad), y las herramientas para controlarlo: Budgets, Cost Explorer, detección de anomalías, etiquetas de costos y una rutina de limpieza.'
date: 2027-01-01
series: devops
tags: [AWS, Costos, FinOps, DevOps, Intermedio]
draft: false
---

"Me llegó una factura de AWS de 300 dólares y no sé de qué." Es una de las historias más repetidas en los foros de desarrollo. Y casi nunca es culpa de usar mucho AWS, sino de **algo que se quedó encendido** o de **no entender cómo cobra un servicio**.

En un equipo, además, el costo es parte del trabajo: alguien te preguntará "¿cuánto nos va a costar esto?" antes de aprobar tu arquitectura. Hoy aprendes a responder, y a que tu cuenta no te dé sustos.

> En el post de crear tu cuenta segura configuraste el presupuesto de gasto cero. Aquí vamos más allá.

## Cómo cobra AWS

No hay una tarifa única: **cada servicio cobra a su manera**, y casi siempre combinando varias cosas.

| Forma de cobro | Ejemplos |
| --- | --- |
| **Por tiempo encendido** (aunque no se use) | Servidores EC2, bases de datos RDS, tareas de Fargate, balanceadores de carga, NAT Gateway |
| **Por uso** (si no se usa, no cuesta) | Invocaciones de Lambda, peticiones a S3 o DynamoDB bajo demanda, API Gateway |
| **Por almacenamiento** (GB al mes) | S3, discos EBS, instantáneas, logs de CloudWatch |
| **Por transferencia de datos** | Datos que **salen** de AWS a internet, o entre regiones |

La regla que más te ayudará: **lo que se cobra por tiempo encendido es lo que da sustos**, porque cuesta dinero **aunque nadie lo use**. Una Lambda olvidada no cuesta nada; una base de datos olvidada, sí, cada hora.

### La transferencia de datos

- Los datos que **entran** a AWS son, en general, gratis.
- Los que **salen** a internet se cobran por GB (con una parte gratuita al mes).
- Mover datos **entre regiones** o entre zonas de disponibilidad también puede costar.

Por eso CloudFront (post de CloudFront) suele abaratar una web con mucho tráfico: sirve desde la caché en vez de desde S3.

## Los sospechosos habituales

Estos son los que aparecen una y otra vez en las facturas sorpresa. Los precios exactos cambian según la región y con el tiempo; lo importante es saber que **existen**.

| Recurso | Por qué sorprende |
| --- | --- |
| **NAT Gateway** | Necesario para que lo que está en subredes privadas salga a internet. Cobra **por hora** y **por GB procesado**: en un proyecto pequeño, puede costar más que todo lo demás junto |
| **Balanceadores de carga** (ALB) | Coste fijo por hora, aunque no reciban ni una petición |
| **Direcciones IPv4 públicas** | AWS cobra por cada IPv4 pública, en uso o no: servidores, balanceadores, bases de datos públicas... |
| **RDS olvidada** | Cobra por hora. Y si la **detienes**, AWS la vuelve a encender sola a los 7 días |
| **Discos EBS e instantáneas** | Al borrar un servidor EC2, sus discos o instantáneas pueden quedarse, cobrando |
| **Logs de CloudWatch** | Sin retención, se guardan para siempre |
| **Recursos en otra región** | Creaste algo en otra región para probar y nunca lo ves, porque la consola muestra la tuya |
| **Credenciales filtradas** | Alguien encuentra unas *access keys* y lanza servidores para minar criptomonedas |

## Herramienta 1: Budgets (presupuestos)

Ya creaste el **presupuesto de gasto cero**. En un equipo, lo habitual es un presupuesto **por cuenta** (o por proyecto) con varios avisos:

1. **Billing and Cost Management** → **Presupuestos** → **Crear presupuesto** → **Presupuesto de costos**.
2. Importe mensual: por ejemplo, 50 dólares para la cuenta de desarrollo.
3. Alertas:
   - Al **50 %** del **real** (gasto que ya ha pasado).
   - Al **80 %** del **real**.
   - Al **100 %** del **pronosticado** (AWS estima que, a este ritmo, superarás el presupuesto a fin de mes). Esta es la más útil: te avisa **antes**.
4. Destinatarios: los emails del equipo, o un tema de **SNS** conectado al canal del equipo.

Un presupuesto **avisa**, pero **no apaga nada**. Existen las **acciones de presupuesto** (por ejemplo, aplicar una política que impida crear recursos), pero para empezar, el aviso basta.

## Herramienta 2: Cost Explorer

**Cost Explorer** responde a "¿en qué me estoy gastando el dinero?". Está en **Billing and Cost Management** → **Cost Explorer**.

- **Agrupa por servicio**: verás qué servicio se lleva más.
- **Agrupa por región**: descubre ese recurso que olvidaste en otra región.
- **Agrupa por tipo de uso** (*usage type*): el nivel de detalle que te dice, por ejemplo, que el gasto de "EC2" en realidad es `NatGateway-Hours`.
- **Granularidad diaria**: localiza **el día** en que el gasto se disparó, y piensa qué se desplegó ese día.

Los datos tienen un retraso de hasta un día: no es en tiempo real.

## Herramienta 3: detección de anomalías

**Cost Anomaly Detection** (detección de anomalías de costos) aprende cuánto gastas normalmente y te avisa si algo se sale de lo habitual: "el gasto de Lambda de hoy es 10 veces el normal". Detecta cosas que un presupuesto fijo no ve, como un bucle infinito que empieza a mitad de mes.

**Billing and Cost Management** → **Detección de anomalías de costos** → crea un **monitor** de servicios de AWS y una suscripción con tu email.

## Herramienta 4: etiquetas de costos

Cuando varias apps comparten una cuenta, "Lambda: 80 dólares" no dice de **qué** app. Las **etiquetas** (*tags*) sí.

Una etiqueta es un par clave-valor que pegas a un recurso:

```bash
proyecto = tienda
entorno  = dev
equipo   = pagos
```

Para que aparezcan en la factura:

1. Etiqueta los recursos (al crearlos, o después con **Tag Editor**).
2. En **Billing** → **Etiquetas de asignación de costos**, **activa** las claves `proyecto`, `entorno` y `equipo`.
3. En Cost Explorer, **agrupa por** la etiqueta `proyecto`.

> Las etiquetas activadas solo cuentan **desde que las activas**: no se aplican al gasto pasado. Actívalas el primer día.

Si creas la infraestructura con código (post de CDK o de Terraform), puedes poner las etiquetas a **todos** los recursos de golpe y no olvidarte de ninguna.

## Herramienta 5: encontrar lo que olvidaste

- **Resource Explorer**: busca recursos en **todas las regiones** a la vez. Perfecto para "¿qué tengo encendido en esta cuenta?".
- **Tag Editor**: lista recursos por región y tipo, y muestra cuáles **no** tienen etiquetas.
- **Uso de la capa gratuita**: en Billing puedes ver cuánto llevas usado de los límites gratuitos de tu cuenta.

## Estimar antes de construir

Antes de proponer una arquitectura, usa la **AWS Pricing Calculator** ([calculator.aws](https://calculator.aws)): añades los servicios, rellenas el uso esperado (peticiones al mes, GB, horas) y te da un costo mensual estimado que puedes compartir con un enlace.

Haz el ejercicio con la API de tareas de los posts anteriores:

- **Opción serverless** (API Gateway + Lambda + DynamoDB): con poco tráfico, es casi gratis; el costo **crece con el uso**.
- **Opción contenedores** (ECS Fargate + ALB + RDS): tiene un **costo fijo** mensual aunque nadie la use, pero con tráfico alto y constante puede salir más barata.

Saber explicar esta diferencia es muy valorado en un equipo.

## Una rutina para no llevarte sustos

**Al terminar cada práctica:**

- Borra lo que creaste, empezando por lo que cobra por hora: bases de datos, servicios de ECS, balanceadores, NAT Gateway, servidores.
- Si usaste infraestructura como código: `cdk destroy` o `terraform destroy`.

**Cada semana** (o en cuanto te llegue un aviso):

- Abre Cost Explorer agrupado por servicio y por región, con granularidad diaria.
- Busca en Resource Explorer qué hay encendido.

**Siempre:**

- Pon **retención** a los logs y **etiquetas** a los recursos.
- Nunca subas credenciales a Git.

## Tu turno

1. Crea un presupuesto mensual con avisos al 50 % y 80 % del gasto real y al 100 % del pronosticado.
2. Abre Cost Explorer, agrupa los últimos 3 meses por servicio y luego por región. ¿Hay algo que no esperabas?
3. Activa un monitor de detección de anomalías de costos.
4. Etiqueta los recursos de una de tus prácticas con `proyecto` y `entorno`, y activa esas etiquetas en Billing.
5. Estima en la Pricing Calculator cuánto costaría la API de tareas con 1 millón de peticiones al mes en las dos opciones (serverless y contenedores).
6. Usa Resource Explorer para buscar recursos olvidados en todas las regiones, y borra lo que sobre.

## Errores comunes

- **Creer que "no lo uso" significa "no lo pago"**: lo que se cobra por hora cuesta encendido, se use o no.
- **Detener una RDS en vez de borrarla** y olvidarse: vuelve a arrancar a los 7 días.
- **Montar una VPC con NAT Gateway para una práctica** sin saber cuánto cuesta.
- **No tener ningún presupuesto** o enviar las alertas a un email que nadie lee.
- **Activar las etiquetas de costos tarde** y no poder repartir el gasto pasado.
- **Mirar solo tu región** y no ver lo que dejaste en otra.

## Para profundizar

- [Gestionar costos con AWS Budgets (documentación oficial, en inglés)](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)
- [AWS Pricing Calculator](https://calculator.aws)

En resumen: AWS cobra **por tiempo encendido**, **por uso**, **por almacenamiento** y **por transferencia**, y los sustos vienen de lo que **cobra por hora**: NAT Gateway, balanceadores, IPv4 públicas, bases de datos olvidadas. Contrólalo con **Budgets** (con aviso sobre el gasto **pronosticado**), **Cost Explorer** (por servicio, región y día), **detección de anomalías** y **etiquetas de costos** activadas desde el primer día. Estima con la **Pricing Calculator** antes de construir y **borra** lo que no uses al terminar.
