---
title: 'Infraestructura como código: qué es Terraform (y por qué no crear servidores a mano)'
description: 'Crear servidores, bases de datos y buckets haciendo clics en una consola no escala. Qué es la infraestructura como código, cómo funciona Terraform (init, plan, apply), un ejemplo con AWS S3 y las alternativas.'
date: 2026-12-21
series: devops
tags: [DevOps, AWS, Terraform]
draft: false
---

Para publicar tu web en AWS entraste a la consola, creaste un bucket de S3, configuraste los permisos, creaste una distribución de CloudFront, un certificado... unos 40 clics. Funciona.

Ahora necesitas **lo mismo para staging**. Y otro para un cliente nuevo. Y alguien cambió una opción hace tres meses y nadie sabe cuál ni por qué. ¿Te acuerdas de los 40 clics exactos?

**Infraestructura como código** (*Infrastructure as Code*, IaC) resuelve esto: **describes tu infraestructura en archivos de texto**, y una herramienta la crea por ti.

## Qué ganas

- **Reproducible**: el mismo código crea staging, producción o el entorno de un cliente nuevo, idénticos.
- **Versionado en Git**: sabes **quién cambió qué, cuándo y por qué**, y puedes volver atrás.
- **Revisable**: los cambios de infraestructura pasan por **pull requests**, como el código.
- **Documentado**: el código **es** la documentación de lo que existe.
- **Sin "manos temblorosas"**: no depende de que alguien recuerde los pasos.

## Declarativo: describes el resultado, no los pasos

La mayoría de herramientas de IaC son **declarativas**: no escribes "crea un bucket, luego activa esto, luego aquello", sino **"quiero que exista un bucket con esta configuración"**. La herramienta compara lo que describes con lo que existe y hace **solo los cambios necesarios**.

## Terraform en la práctica

**Terraform** (de HashiCorp) es la herramienta de IaC más conocida. Funciona con AWS, Google Cloud, Azure y cientos de servicios más gracias a sus **providers**. Usa su propio lenguaje, **HCL**, que es bastante legible.

> Sobre la licencia: en 2023 Terraform cambió a una licencia no open source, y la comunidad creó **OpenTofu**, una alternativa compatible y abierta. Lo que aprendes aquí sirve para las dos.

### Un ejemplo: un bucket de S3

Archivo `main.tf`:

```hcl
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

variable "entorno" {
  type    = string
  default = "staging"
}

resource "aws_s3_bucket" "web" {
  bucket = "mi-tienda-web-${var.entorno}"

  tags = {
    Proyecto = "mi-tienda"
    Entorno  = var.entorno
  }
}

resource "aws_s3_bucket_versioning" "web" {
  bucket = aws_s3_bucket.web.id

  versioning_configuration {
    status = "Enabled"
  }
}

output "nombre_bucket" {
  value = aws_s3_bucket.web.bucket
}
```

Las piezas:

| Bloque | Qué es |
| --- | --- |
| `provider` | Con qué servicio trabajas (AWS) y en qué región |
| `resource` | Algo que quieres que exista: un bucket, un servidor, una base de datos |
| `variable` | Un valor configurable (como un parámetro) |
| `output` | Un valor que quieres ver al terminar |

Fíjate en `aws_s3_bucket.web.id`: un recurso puede **referenciar** a otro, y Terraform entiende en qué orden crearlos.

### El ciclo de trabajo

```bash
terraform init      # descarga los providers (una vez, o al añadir uno nuevo)
terraform plan      # muestra QUÉ va a cambiar, sin cambiar nada
terraform apply     # aplica los cambios (pide confirmación)
terraform destroy   # elimina todo lo que gestiona este código
```

`terraform plan` es el paso más importante: te enseña exactamente qué se va a **crear (+)**, **modificar (~)** o **destruir (-)** antes de tocar nada:

```text
  # aws_s3_bucket.web will be created
  + resource "aws_s3_bucket" "web" {
      + bucket = "mi-tienda-web-staging"
      ...
    }

Plan: 2 to add, 0 to change, 0 to destroy.
```

Para crear producción con el mismo código:

```bash
terraform apply -var="entorno=produccion"
```

(En proyectos reales, cada entorno suele tener su propio estado y sus propios archivos de variables, pero la idea es esta).

### El estado

Terraform guarda en un archivo de **estado** (`terraform.tfstate`) qué recursos creó y cómo están. Así sabe qué tiene que cambiar en cada `plan`.

Dos reglas importantes:

- **No subas el estado a Git**: puede contener datos sensibles. En equipos se guarda en un **backend remoto** (por ejemplo, un bucket de S3 con bloqueo) para que todos usen el mismo.
- **No cambies a mano lo que gestiona Terraform**: si cambias algo en la consola, el código y la realidad dejan de coincidir (*drift*) y el próximo `apply` puede deshacer tu cambio.

## Las alternativas

| Herramienta | Lenguaje | Detalle |
| --- | --- | --- |
| **Terraform / OpenTofu** | HCL | Multi-nube, el más extendido |
| **AWS CloudFormation** | YAML / JSON | Oficial de AWS, solo AWS |
| **AWS CDK** | TypeScript, Python... | Escribes la infraestructura en un lenguaje de programación; genera CloudFormation |
| **Pulumi** | TypeScript, Python, Go... | Como Terraform, pero con lenguajes de programación |
| **Serverless Framework / SST** | YAML / TypeScript | Centrados en aplicaciones serverless |

Si ya sabes TypeScript, **AWS CDK** o **Pulumi** pueden resultarte más naturales. Si buscas lo más demandado en ofertas de DevOps, **Terraform**.

## Errores comunes

- **Subir el archivo de estado o claves de AWS** al repositorio.
- **Hacer `apply` sin leer el `plan`**, sobre todo si aparece un "destroy".
- **Mezclar cambios a mano y con código** en los mismos recursos.
- **Empezar con IaC para algo que es un único bucket de prueba**: para experimentar, la consola está bien. IaC brilla cuando hay que **repetir** o **mantener**.
- **Dejar recursos encendidos** tras un experimento: `terraform destroy` es tu amigo (y tu factura te lo agradecerá).

## Para profundizar

- En esta serie: **Staging vs producción**, **CI/CD con GitHub Actions** y **AWS S3: publica tu web estática paso a paso**.
- [Documentación de Terraform](https://developer.hashicorp.com/terraform/docs) y [OpenTofu](https://opentofu.org/docs/)

En resumen: la **infraestructura como código** describe servidores, bases de datos y demás en **archivos versionados en Git**, en lugar de clics en una consola. Con **Terraform** declaras los **recursos** que quieres, revisas los cambios con **`plan`** y los aplicas con **`apply`**. Consigues entornos **reproducibles, revisables y documentados**. Guarda el **estado** fuera de Git y no cambies a mano lo que gestiona el código.
