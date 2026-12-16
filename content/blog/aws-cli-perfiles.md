---
title: 'AWS CLI en equipo: perfiles, SSO y varias cuentas sin liarte'
description: 'Cómo instalar y configurar la AWS CLI con IAM Identity Center (aws configure sso), qué hay en ~/.aws/config, cómo trabajar con perfiles para desarrollo, staging y producción, AWS_PROFILE, --query y --output, y cómo no subir nunca credenciales a Git.'
date: 2026-12-16
series: devops
tags: [AWS, CLI, Terminal, DevOps, Intermedio]
draft: false
---

En un equipo casi nadie trabaja solo con la consola web de AWS. Los scripts de despliegue, las tareas de GitHub Actions y la mitad de los comandos que te pasarán por Slack empiezan por `aws`. Es la **AWS CLI**, la herramienta de terminal para manejar AWS.

Y en un equipo hay un problema añadido: no tienes **una** cuenta de AWS, sino varias (desarrollo, staging, producción...). Ejecutar un comando en la cuenta equivocada es uno de los sustos más típicos. Hoy vas a configurar la CLI **bien**: con credenciales temporales y un perfil por cuenta.

> Necesitas tu usuario de IAM Identity Center (lo creaste en el post de la cuenta segura) y saber qué es un rol (post de IAM para equipos).

## Paso 1: instalar la CLI

Sigue la [guía oficial de instalación](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) para tu sistema. En resumen:

- **Windows**: descarga y ejecuta el instalador `.msi`.
- **macOS**: descarga el instalador `.pkg` (o `brew install awscli`).
- **Linux**: descarga el `.zip`, descomprímelo y ejecuta `sudo ./aws/install`.

Cierra y vuelve a abrir la terminal y comprueba la versión:

```bash
aws --version
```

Debe empezar por `aws-cli/2.`. La versión 1 es antigua y no tiene todo lo que usaremos.

## Paso 2: configurar el acceso con SSO

```bash
aws configure sso
```

La CLI te hace unas preguntas:

```bash
SSO session name (Recommended): mi-empresa
SSO start URL [None]: https://d-xxxxxxxxxx.awsapps.com/start
SSO region [None]: us-east-1
SSO registration scopes [sso:account:access]:
```

- **SSO session name**: un nombre para esta conexión. Pon el de tu empresa o `personal`.
- **SSO start URL**: la URL de tu portal de acceso de Identity Center.
- **SSO region**: la región donde se activó Identity Center (te la dirá quien lo administre).
- **Scopes**: pulsa Enter para dejar el valor por defecto.

Se abre el navegador para que inicies sesión y apruebes el acceso. Al volver a la terminal, te pregunta qué **cuenta** y qué **rol** usar (si tienes varios), y después:

```bash
Default client Region [None]: us-east-1
CLI default output format [None]: json
Profile name [Developer-123456789012]: dev
```

El **nombre del perfil** es lo que escribirás en cada comando, así que elige uno corto y claro: `dev`, `staging`, `prod`.

Comprueba que funciona:

```bash
aws sts get-caller-identity --profile dev
```

```json
{
  "UserId": "AROAEXAMPLE:ana@empresa.com",
  "Account": "123456789012",
  "Arn": "arn:aws:sts::123456789012:assumed-role/AWSReservedSSO_Developer_abc123/ana@empresa.com"
}
```

Te dice **en qué cuenta** y **con qué rol** estás. Es el comando que más vas a usar para responder "¿dónde estoy?".

## Qué se ha guardado: `~/.aws/config`

La CLI guarda la configuración en una carpeta `.aws` dentro de tu carpeta de usuario (`C:\Users\tu-usuario\.aws` en Windows, `~/.aws` en macOS y Linux). Abre el archivo `config`:

```ini
[sso-session mi-empresa]
sso_start_url = https://d-xxxxxxxxxx.awsapps.com/start
sso_region = us-east-1
sso_registration_scopes = sso:account:access

[profile dev]
sso_session = mi-empresa
sso_account_id = 123456789012
sso_role_name = Developer
region = us-east-1
output = json
```

Fíjate en que **no hay ninguna contraseña ni clave**. Solo dice "para el perfil `dev`, entra por esta sesión de SSO a esta cuenta con este rol". Las credenciales temporales se guardan aparte, en una caché, y **caducan solas** (normalmente en unas horas).

## Paso 3: un perfil por cuenta

Repite `aws configure sso` para cada cuenta o rol que tengas, o copia el bloque del perfil y cambia la cuenta y el rol a mano:

```ini
[profile staging]
sso_session = mi-empresa
sso_account_id = 234567890123
sso_role_name = Developer
region = us-east-1

[profile prod]
sso_session = mi-empresa
sso_account_id = 345678901234
sso_role_name = ReadOnly
region = us-east-1
```

Todos comparten la misma sesión de SSO: inicias sesión **una vez** y te sirve para todos.

```bash
aws configure list-profiles
```

## Paso 4: el día a día

Cada mañana (o cuando caduquen las credenciales):

```bash
aws sso login --sso-session mi-empresa
```

Si un comando falla con un error como *Token has expired* o *The SSO session associated with this profile has expired*, es eso: vuelve a hacer `aws sso login`.

Para elegir el perfil tienes dos opciones:

**1. `--profile` en cada comando** (lo más explícito):

```bash
aws s3 ls --profile dev
```

**2. La variable de entorno `AWS_PROFILE`** (para no repetirlo):

```bash
# macOS / Linux
export AWS_PROFILE=dev

# Windows (PowerShell)
$env:AWS_PROFILE = "dev"
```

A partir de ahí, todos los comandos de **esa terminal** usan `dev`. Y no solo la CLI: el **SDK de AWS** de tu código Node.js (o Python) también lee `AWS_PROFILE`, así que tu app en local usará las mismas credenciales.

> ⚠️ Con `AWS_PROFILE` es fácil olvidar en qué cuenta estás. Antes de cualquier comando que **borre** o **cambie** algo, ejecuta `aws sts get-caller-identity`. Muchos equipos dan a producción solo permisos de lectura para que un despiste no pueda romper nada.

## Comandos útiles para empezar

```bash
aws s3 ls                                   # lista tus buckets
aws s3 ls s3://mi-bucket/imagenes/          # lista archivos de una "carpeta"
aws s3 cp foto.webp s3://mi-bucket/         # sube un archivo
aws lambda list-functions                   # lista tus funciones Lambda
aws logs tail /aws/lambda/saludo-api --follow   # sigue los logs de una Lambda en directo
```

Para cualquier comando, la ayuda está en la propia CLI:

```bash
aws s3 help
aws lambda list-functions help
```

## Filtrar la salida: `--query` y `--output`

Las respuestas son JSON, a veces enormes. Con **`--query`** (que usa el lenguaje JMESPath) te quedas solo con lo que te interesa:

```bash
aws lambda list-functions --query "Functions[].FunctionName"
```

```json
["saludo-api", "procesar-imagenes", "enviar-emails"]
```

Con **`--output`** cambias el formato:

```bash
aws lambda list-functions --query "Functions[].[FunctionName, Runtime]" --output table
```

```bash
-------------------------------------
|           ListFunctions           |
+--------------------+--------------+
|  saludo-api        |  nodejs22.x  |
|  procesar-imagenes |  nodejs22.x  |
+--------------------+--------------+
```

Y `--output text` es perfecto para guardar un valor en un script:

```bash
CUENTA=$(aws sts get-caller-identity --query Account --output text)
echo "Estoy en la cuenta $CUENTA"
```

## ¿Y las *access keys*?

Verás tutoriales que usan `aws configure` (sin `sso`) y te piden una **Access Key ID** y una **Secret Access Key**. Eso crea un archivo `~/.aws/credentials` con claves **permanentes**.

En un equipo, evítalo para las personas:

- No caducan: si se filtran, valen hasta que alguien las desactive.
- Bots automáticos rastrean GitHub buscándolas, y las encuentran en minutos.
- No se ve quién las está usando si se comparten.

Si alguna vez tienes que usarlas (por ejemplo, en un sistema antiguo que no admite SSO), que sean con **mínimos permisos** y **nunca** dentro del proyecto.

## Que no acaben en Git

Las credenciales viven en tu carpeta de usuario, **fuera** del proyecto, y ahí deben quedarse. Aun así:

- No copies `~/.aws/credentials` ni claves dentro del repo, ni en un `.env` que se suba.
- Asegúrate de que `.env` está en tu `.gitignore`.
- Si alguna vez subes una clave por error: **desactívala inmediatamente** en IAM. Borrar el commit no basta, porque sigue en el historial y quizá ya la han copiado.

## Tu turno

1. Instala la CLI v2 y configura tu perfil con `aws configure sso`.
2. Abre `~/.aws/config` y localiza tu perfil y tu sesión de SSO.
3. Lista tus buckets con `aws s3 ls`, primero con `--profile` y después con `AWS_PROFILE`.
4. Muestra tus funciones Lambda en formato tabla, solo con el nombre y la memoria (`MemorySize`).
5. Reto: crea un segundo perfil para la misma cuenta pero con otro rol (por ejemplo, de solo lectura) y comprueba con `get-caller-identity` que el ARN cambia.

## Errores comunes

- **"Mis recursos no aparecen"**: estás en otra cuenta, otro perfil u otra región. `aws sts get-caller-identity` y revisa `region` en tu perfil (o usa `--region`).
- **Credenciales caducadas**: `aws sso login` y listo.
- **Usar la CLI v1**: actualiza a la v2.
- **Olvidar que `AWS_PROFILE` solo vale para esa terminal**: una terminal nueva vuelve al perfil por defecto.
- **Ejecutar en producción un comando pensado para desarrollo**. Revisa siempre dónde estás antes de borrar.
- **Guardar *access keys* en el proyecto.**

## Para profundizar

- [Configurar la CLI con IAM Identity Center (documentación oficial, en inglés)](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html)
- [Filtrar la salida con --query (documentación oficial, en inglés)](https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-filter.html)

En resumen: la **AWS CLI v2** se configura con **`aws configure sso`**, que guarda en **`~/.aws/config`** un **perfil** por cuenta y rol, sin ninguna clave. Inicias sesión con **`aws sso login`** y eliges perfil con **`--profile`** o **`AWS_PROFILE`**, que también usa el SDK de tu código. Filtra respuestas con **`--query`** y **`--output`**, comprueba siempre dónde estás con **`aws sts get-caller-identity`** y deja las *access keys* fuera de tu vida (y de Git).
