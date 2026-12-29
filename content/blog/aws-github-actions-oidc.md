---
title: 'Desplegar en AWS desde GitHub Actions con OIDC (sin access keys en el repo)'
description: 'Por qué no guardar access keys de AWS en los secretos de GitHub y cómo usar OIDC en su lugar: el proveedor de identidad, un rol con política de confianza limitada a tu repo y rama, el workflow con configure-aws-credentials y un despliegue completo a S3 y CloudFront.'
date: 2026-12-29
series: devops
tags: [AWS, GitHub Actions, CI/CD, Seguridad, Avanzado]
draft: false
---

En el post de CI/CD con GitHub Actions automatizaste las pruebas y el build. El paso lógico es que, al hacer `push` a `main`, tu web o tu API **se despliegue sola** en AWS.

Para eso, GitHub necesita permiso para tocar tu cuenta de AWS. La forma que verás en muchos tutoriales es crear unas **access keys** y guardarlas en los secretos del repositorio. Funciona, pero es justo lo que los equipos intentan **evitar**. Hoy lo haces de la forma moderna: con **OIDC**.

## El problema de las access keys en GitHub

- **No caducan**: valen hasta que alguien las desactive. Si se filtran (un log, una acción de terceros maliciosa, un ex compañero que las copió), dan acceso durante meses.
- **Hay que rotarlas** a mano cada cierto tiempo, y nadie se acuerda.
- **Cualquier workflow** del repo puede usarlas, incluso uno de una rama de pruebas.

## La idea de OIDC

**OIDC** (*OpenID Connect*) es un estándar para que un sistema demuestre **quién es** a otro. Aplicado a nuestro caso:

1. Cuando un workflow se ejecuta, **GitHub le da un token** firmado que dice, por ejemplo: "soy el repositorio `ana/mi-web`, rama `main`, y me estoy ejecutando ahora".
2. El workflow le presenta ese token a **AWS** y le pide asumir un **rol**.
3. AWS comprueba la firma (que realmente lo emitió GitHub) y que el rol **confía** en ese repositorio y esa rama.
4. Si todo cuadra, AWS le da **credenciales temporales**, válidas solo una hora.

Resultado: **ningún secreto guardado** en GitHub. Nada que filtrar, nada que rotar.

## Paso 1: el proveedor de identidad en AWS

Le dices a AWS: "confía en los tokens que firma GitHub". Se hace **una vez por cuenta de AWS**.

1. **IAM** → **Proveedores de identidad** → **Agregar proveedor**.
2. **Tipo**: OpenID Connect.
3. **URL del proveedor**: `https://token.actions.githubusercontent.com`
4. **Audiencia**: `sts.amazonaws.com`
5. **Agregar proveedor**.

## Paso 2: el rol que asumirá GitHub

**IAM** → **Roles** → **Crear rol** → **Identidad web** → elige el proveedor `token.actions.githubusercontent.com` y la audiencia `sts.amazonaws.com`. Rellena tu organización (o usuario) de GitHub, el repositorio y la rama.

Lo importante es la **política de confianza** resultante. Ábrela y comprueba que se parece a esta:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:ana/mi-web:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

La línea crítica es **`sub`** (*subject*): dice **qué** workflows pueden asumir el rol. Aquí, **solo** los del repositorio `ana/mi-web` ejecutándose en la rama `main`.

> ⚠️ **Nunca** dejes la condición `sub` abierta (por ejemplo, `repo:*` o sin condición). Significaría que **cualquier repositorio de GitHub del mundo** podría asumir tu rol.

Algunas variantes útiles del `sub`:

| Valor | Quién puede asumir el rol |
| --- | --- |
| `repo:ana/mi-web:ref:refs/heads/main` | Solo la rama `main` |
| `repo:ana/mi-web:environment:production` | Solo los jobs que usan el *environment* `production` de GitHub |
| `repo:ana/mi-web:pull_request` | Los workflows lanzados por pull requests |
| `repo:ana/mi-web:*` | Cualquier rama o evento del repo (con `StringLike` en vez de `StringEquals`) |

Usar **environments** de GitHub es muy buena idea para producción: puedes exigir que alguien apruebe el despliegue antes de que el job se ejecute.

### Los permisos del rol

En el mismo asistente, añade una política con **solo** lo que necesita el despliegue. Para la web del post de CloudFront:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SubirWeb",
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::web-tunombre-2026"
    },
    {
      "Sid": "SubirArchivos",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::web-tunombre-2026/*"
    },
    {
      "Sid": "InvalidarCache",
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::123456789012:distribution/E1ABCDEF2GHIJK"
    }
  ]
}
```

`s3:ListBucket` va sobre el **bucket** (lo necesita `aws s3 sync` para comparar archivos) y `PutObject` / `DeleteObject`, sobre **sus archivos** (`/*`). Ponle al rol un nombre claro, como `github-deploy-mi-web`, y copia su **ARN**.

## Paso 3: el workflow

Crea `.github/workflows/deploy.yml`:

```yaml
name: Desplegar web

on:
  push:
    branches: [main]

permissions:
  id-token: write   # necesario para pedir el token de OIDC
  contents: read    # para poder hacer checkout del código

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - run: npm run build

      - name: Credenciales de AWS (OIDC)
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-deploy-mi-web
          aws-region: us-east-1

      - name: Subir a S3
        run: |
          aws s3 sync dist/assets s3://web-tunombre-2026/assets --delete \
            --cache-control "public, max-age=31536000, immutable"
          aws s3 sync dist/ s3://web-tunombre-2026 --delete --exclude "assets/*" \
            --cache-control "no-cache"

      - name: Invalidar index.html en CloudFront
        run: aws cloudfront create-invalidation --distribution-id E1ABCDEF2GHIJK --paths "/index.html"
```

Lo nuevo:

- **`permissions: id-token: write`**: sin esto, GitHub **no** le da el token al workflow, y fallará con un error del tipo *Credentials could not be loaded* o *Could not get ID token*.
- **`aws-actions/configure-aws-credentials`**: la acción oficial de AWS. Pide el token a GitHub, asume el rol y deja las credenciales temporales listas para los siguientes pasos. Los runners de GitHub ya traen la **AWS CLI** instalada.
- **No hay ningún secreto**. El ARN del rol no es secreto: sin el token de GitHub de **ese** repo y **esa** rama, no sirve de nada. Aun así, muchos equipos lo guardan en una **variable** del repositorio (`vars.AWS_ROLE_ARN`) para no repetirlo.

Haz `push` a `main` y mira la pestaña **Actions**: tu web se despliega sola.

## Un despliegue de contenedores (ECS)

El patrón es el mismo para el post de ECS. El rol necesita permisos de ECR y ECS, y los pasos serían:

```yaml
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: ${{ vars.AWS_ROLE_ARN }}
          aws-region: us-east-1

      - name: Login en ECR
        id: ecr
        uses: aws-actions/amazon-ecr-login@v2

      - name: Construir y subir la imagen
        run: |
          IMAGEN=${{ steps.ecr.outputs.registry }}/tienda-api:${{ github.sha }}
          docker build -t $IMAGEN .
          docker push $IMAGEN
```

Y después, las acciones oficiales `aws-actions/amazon-ecs-render-task-definition` y `aws-actions/amazon-ecs-deploy-task-definition` crean la nueva revisión con esa imagen y actualizan el servicio. Usar `github.sha` (el hash del commit) como etiqueta te dice exactamente qué commit está en producción.

## Desarrollo, staging y producción

En un equipo, lo habitual es un rol **por entorno**, cada uno en su cuenta de AWS (lo verás en el post de varias cuentas con Organizations):

| Evento | Entorno | Rol que puede asumir |
| --- | --- | --- |
| Push a `develop` | Desarrollo | `repo:empresa/tienda:ref:refs/heads/develop` |
| Push a `main` | Staging | `repo:empresa/tienda:ref:refs/heads/main` |
| Release aprobada | Producción | `repo:empresa/tienda:environment:production` |

Así, aunque alguien modifique un workflow en una rama cualquiera, **no puede** desplegar en producción: AWS rechazará el token porque el `sub` no coincide.

## Tu turno

1. Crea el proveedor de identidad de GitHub en tu cuenta de AWS.
2. Crea el rol `github-deploy-mi-web` con la confianza limitada a tu repo y a `main`, y la política mínima para tu bucket y tu distribución.
3. Añade el workflow, haz un cambio visible en tu web y haz `push`. Comprueba que se despliega.
4. Crea una rama `prueba`, cambia el workflow para que también se ejecute en ella y haz `push`: debe **fallar** al asumir el rol. Lee el error.
5. Reto: crea un *environment* `production` en GitHub con aprobación obligatoria y cambia el `sub` del rol a `environment:production`.

## Errores comunes

- **Olvidar `permissions: id-token: write`**: el workflow no recibe el token.
- **`Not authorized to perform sts:AssumeRoleWithWebIdentity`**: el `sub` de la política de confianza no coincide con el repo, la rama o el environment del workflow. Revisa mayúsculas, el nombre exacto del repo y si el job usa `environment:` (entonces el `sub` cambia).
- **Condición `sub` demasiado abierta**, o sin ella.
- **Dar `AdministratorAccess` al rol** del pipeline. Un pipeline comprometido podría hacer cualquier cosa en tu cuenta.
- **Seguir usando access keys** "porque ya estaban". Migra y **desactívalas**.
- **Falta `s3:ListBucket`** y `aws s3 sync` falla con *AccessDenied*.

## Para profundizar

- [Configurar OIDC en AWS (documentación de GitHub, en inglés)](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services)
- [aws-actions/configure-aws-credentials (repositorio oficial)](https://github.com/aws-actions/configure-aws-credentials)

En resumen: no guardes **access keys** de AWS en GitHub. Con **OIDC**, GitHub da a cada workflow un **token** que dice qué repo y qué rama lo ejecuta, y AWS lo cambia por **credenciales temporales** de un **rol** cuya **política de confianza** limita el `sub` a tu repo y tu rama (o environment). En el workflow: **`id-token: write`** y **`aws-actions/configure-aws-credentials`**. Un rol por entorno, con **permisos mínimos**, y ningún secreto que filtrar.
