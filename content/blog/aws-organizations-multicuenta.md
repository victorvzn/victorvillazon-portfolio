---
title: 'Varias cuentas de AWS: por qué los equipos separan dev, staging y producción'
description: 'Por qué un equipo no lo mete todo en una sola cuenta de AWS: AWS Organizations, la cuenta de administración, unidades organizativas, facturación consolidada, políticas de control de servicios (SCP) y acceso del equipo con IAM Identity Center.'
date: 2026-12-30
series: devops
tags: [AWS, Organizations, Seguridad, Arquitectura, Avanzado]
draft: false
---

Cuando empiezas con AWS, tienes **una** cuenta y lo creas todo ahí. Pero en tu primer equipo verás algo distinto: te darán acceso a la cuenta **"dev"**, quizá a **"staging"**, y casi nunca a **"prod"**. Son **cuentas de AWS distintas**, cada una con sus recursos, sus permisos y su factura.

¿Por qué complicarse así? Hoy lo entiendes, y verás cómo se organiza con **AWS Organizations**.

> Necesitas tener claro qué es IAM y cómo funcionan los perfiles de la CLI (posts de IAM para equipos y de la AWS CLI).

## El problema de una sola cuenta

Imagina que desarrollo y producción viven en la misma cuenta:

- Un developer prueba un script de limpieza en "la tabla de pruebas"... que se llama casi igual que la de producción.
- Para que alguien pueda experimentar en desarrollo, tienes que darle permisos **muy** afinados para que no toque producción. Escribir esas políticas bien es difícil, y un error deja una puerta abierta.
- Un bucle infinito en una Lambda de pruebas consume el **límite de concurrencia** de la cuenta, y las Lambdas de producción empiezan a ser rechazadas.
- La factura mezcla todo: ¿cuánto cuesta producción y cuánto los experimentos?
- Si se filtran unas credenciales, el atacante tiene acceso a **todo**.

## La solución: una cuenta por entorno

Una **cuenta de AWS** es la frontera más fuerte que existe en AWS. Lo que pasa en una cuenta **no afecta** a otra: recursos, permisos, límites y factura están separados **por defecto**.

Una estructura típica en un equipo pequeño o mediano:

```bash
Organización
├── Cuenta de administración (solo facturación y gestión, sin aplicaciones)
├── Seguridad
│   ├── log-archive      (los registros de auditoría de todas las cuentas)
│   └── security         (herramientas de seguridad)
├── Workloads (las aplicaciones)
│   ├── tienda-dev
│   ├── tienda-staging
│   └── tienda-prod
└── Sandbox
    └── sandbox-ana      (para experimentar sin miedo)
```

Ventajas:

- **Un error en dev no puede tocar prod**: son cuentas distintas.
- En **dev**, los developers pueden tener permisos amplios para experimentar. En **prod**, casi nadie tiene permisos de escritura; los cambios llegan por el **pipeline** (como en el post de GitHub Actions con OIDC).
- **Límites separados**: un bucle en dev no consume la concurrencia de prod.
- **Factura por cuenta**: sabes exactamente cuánto cuesta cada entorno.

## AWS Organizations

**AWS Organizations** es el servicio (gratuito) que agrupa varias cuentas bajo una misma organización.

### La cuenta de administración

La cuenta desde la que creas la organización se convierte en la **cuenta de administración** (*management account*). Desde ella:

- Creas cuentas nuevas o invitas a cuentas que ya existen.
- Recibes **una sola factura** con el gasto de todas (**facturación consolidada**), y los descuentos por volumen se calculan sobre el total.
- Aplicas políticas a todas las cuentas.

Buena práctica: **no despliegues aplicaciones en la cuenta de administración**. Úsala solo para gestionar. Las políticas de control (abajo) **no** le afectan, así que es la cuenta más poderosa y la que menos debe usarse.

### Unidades organizativas (OU)

Las cuentas se agrupan en **unidades organizativas** (*organizational units*, **OU**), como carpetas: `Seguridad`, `Workloads`, `Sandbox`... Las políticas que aplicas a una OU afectan a todas sus cuentas.

### Crear una cuenta nueva

Desde la consola (**AWS Organizations** → **Agregar una cuenta de AWS**) o con la CLI, desde la cuenta de administración:

```bash
aws organizations create-account --email tienda-dev@tuempresa.com --account-name tienda-dev
```

Cada cuenta necesita **un email distinto**. Un truco habitual: si tu correo admite el `+`, usa `aws+tienda-dev@tuempresa.com`, `aws+tienda-prod@tuempresa.com`...

Las cuentas creadas así tienen un rol, `OrganizationAccountAccessRole`, que la cuenta de administración puede asumir para entrar. Además, AWS permite gestionar **de forma centralizada el acceso raíz** de las cuentas miembro, para que no tengan una contraseña de root que proteger.

## Políticas de control de servicios (SCP)

Las **SCP** (*service control policies*) son la herramienta más potente de Organizations. Definen **lo máximo** que se puede hacer en una cuenta: ni siquiera un administrador de esa cuenta puede saltárselas.

Ojo: una SCP **no da permisos**, solo **limita**. Para hacer algo, hace falta que lo permitan **la SCP y** la política de IAM.

Algunos ejemplos típicos:

**Impedir usar regiones que no usas** (si alguien roba credenciales, no podrá crear servidores de minería en una región que nadie mira):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SoloRegionesPermitidas",
      "Effect": "Deny",
      "NotAction": [
        "iam:*", "organizations:*", "sts:*", "cloudfront:*", "route53:*",
        "support:*", "budgets:*", "ce:*", "account:*"
      ],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestedRegion": ["us-east-1", "sa-east-1"]
        }
      }
    }
  ]
}
```

Fíjate en el `NotAction`: los servicios **globales** (IAM, CloudFront, Route 53, la facturación...) quedan fuera de la regla, porque no pertenecen a una región concreta y se romperían.

**Impedir que una cuenta abandone la organización**:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Deny",
      "Action": "organizations:LeaveOrganization",
      "Resource": "*"
    }
  ]
}
```

Otras habituales: no poder desactivar **CloudTrail** (el registro de auditoría), no poder borrar los logs de seguridad, o en la OU `Sandbox`, no poder crear servicios caros.

> ⚠️ Prueba las SCP primero en una OU de pruebas. Una SCP mal escrita puede bloquear a **todo el mundo** en todas las cuentas de esa OU.

## El acceso del equipo: IAM Identity Center

Con varias cuentas, crear usuarios en cada una sería inmanejable. Aquí brilla **IAM Identity Center** (del post de IAM): se configura **una vez** en la organización y asignas:

| Grupo | tienda-dev | tienda-staging | tienda-prod |
| --- | --- | --- | --- |
| `developers` | `PowerUser` | `Developer` | `ReadOnly` |
| `qa` | `Developer` | `Developer` | `ReadOnly` |
| `plataforma` | `Admin` | `Admin` | `Admin` |

Cada persona entra por el **portal de acceso**, ve **solo** las cuentas que tiene asignadas, y elige con qué rol entrar. Y en la terminal, un perfil por cuenta (post de la AWS CLI):

```ini
[profile tienda-dev]
sso_session = mi-empresa
sso_account_id = 111111111111
sso_role_name = PowerUser
region = us-east-1

[profile tienda-prod]
sso_session = mi-empresa
sso_account_id = 333333333333
sso_role_name = ReadOnly
region = us-east-1
```

## ¿Y si es un proyecto pequeño?

No necesitas montar diez cuentas para un proyecto personal. Pero incluso en uno pequeño, separar **al menos** producción del resto (dos cuentas) te evita la mayoría de los sustos, y Organizations no cuesta nada.

Para organizaciones grandes, AWS tiene **Control Tower**, que monta automáticamente una estructura de cuentas recomendada (una *landing zone*) con sus OU, SCP y registros de auditoría. Es probable que lo encuentres en empresas grandes, aunque no lo configures tú.

## Tu turno

1. Dibuja en papel la estructura de cuentas que montarías para una app con frontend, API y base de datos, con desarrollo, staging y producción.
2. Si tienes tu cuenta personal, crea una organización y una cuenta `sandbox` (usa el truco del `+` en el email). Asígnate acceso con Identity Center.
3. Configura un perfil de la CLI para cada cuenta y comprueba con `aws sts get-caller-identity` que el ID de cuenta cambia.
4. Aplica a la OU de la cuenta sandbox la SCP de regiones permitidas e intenta crear un bucket en una región no permitida. Lee el error.
5. Mira en **Billing** cómo aparece el gasto separado por cuenta.

## Errores comunes

- **Todo en una cuenta**, desarrollo y producción mezclados.
- **Desplegar aplicaciones en la cuenta de administración**, a la que no le afectan las SCP.
- **Una SCP de regiones sin excluir los servicios globales**: deja de funcionar IAM, CloudFront o la facturación.
- **Creer que una SCP da permisos**: solo limita. También hace falta la política de IAM.
- **Dar a todo el mundo permisos de escritura en producción** "por si acaso".
- **Usar el mismo email** para varias cuentas: no se puede.

## Para profundizar

- [¿Qué es AWS Organizations? (documentación oficial, en español)](https://docs.aws.amazon.com/es_es/organizations/latest/userguide/orgs_introduction.html)
- [Organizar tu entorno con varias cuentas (whitepaper oficial, en inglés)](https://docs.aws.amazon.com/whitepapers/latest/organizing-your-aws-environment/organizing-your-aws-environment.html)

En resumen: los equipos usan **una cuenta de AWS por entorno** porque la cuenta es la frontera más fuerte: un error en **dev** no toca **prod**, y los límites y la factura van por separado. **AWS Organizations** las agrupa con **facturación consolidada** y **OU**, y las **SCP** marcan lo **máximo** que se puede hacer en cada cuenta (no dan permisos, solo limitan). El equipo entra a todas con **IAM Identity Center**, con un rol distinto en cada entorno.
