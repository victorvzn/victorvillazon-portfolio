---
title: 'AWS CloudFront: HTTPS, dominio propio y caché para tu web en S3'
description: 'Qué es una CDN y cómo poner CloudFront delante de un bucket de S3 privado con Origin Access Control, certificado gratis con ACM, tu dominio con Route 53, rutas de una SPA, cabeceras de caché para Vite e invalidaciones al desplegar.'
date: 2026-12-17
series: devops
tags: [AWS, CloudFront, S3, Despliegue, DevOps, Intermedio]
draft: false
---

En el post de S3 publicaste tu web, pero quedaron dos problemas: la URL es `http://` (sin la **s** de seguro) y es un nombre larguísimo como `web-tunombre-2026.s3-website-us-east-1.amazonaws.com`. Además, el bucket tuvo que ser **público**.

Hoy lo arreglas todo con **CloudFront**: HTTPS, tu propio dominio, una web más rápida en todo el mundo y un bucket **privado**. Es exactamente la arquitectura que verás en muchos equipos para sus frontends.

## ¿Qué es una CDN?

Imagina que tu bucket está en Virginia (Estados Unidos). Un usuario de Lima pide tu web: la petición viaja hasta Virginia y vuelve. Uno de Madrid, igual. Cada viaje suma milisegundos.

Una **CDN** (*Content Delivery Network*, red de distribución de contenido) tiene servidores repartidos por todo el mundo, las **ubicaciones de borde** (*edge locations*). La primera vez que alguien de Lima pide tu `logo.webp`, el servidor de borde más cercano lo trae de Virginia y **se guarda una copia** (la **caché**). El siguiente usuario de esa zona lo recibe desde cerca, sin ir hasta Virginia.

**CloudFront** es la CDN de AWS. Además de la velocidad, te da:

- **HTTPS** con un certificado gratuito.
- **Tu dominio**: `www.tuweb.com` en vez de la URL de S3.
- **Un bucket privado**: nadie puede saltarse CloudFront y leer el bucket directamente.

La arquitectura queda así:

```bash
Usuario → https://www.tuweb.com → CloudFront (caché en todo el mundo) → S3 (bucket privado)
```

## Paso 1: un bucket privado

Si sigues con el bucket del post de S3, vamos a dejarlo como debería estar:

1. En el bucket → **Propiedades** → **Alojamiento de sitios web estáticos** → **Editar** → **Deshabilitar**. CloudFront leerá los archivos directamente, no necesita el modo "sitio web".
2. **Permisos** → **Política del bucket** → bórrala (CloudFront creará la suya).
3. **Permisos** → **Bloquear acceso público** → **actívalo** otra vez.

Si empiezas de cero, crea un bucket nuevo **dejando el bloqueo de acceso público activado** (la opción por defecto) y sube el contenido de tu carpeta `dist/`.

## Paso 2: crear la distribución

En CloudFront, a la configuración que creas se le llama **distribución**.

1. En la consola, busca **CloudFront** → **Crear distribución**.
2. **Origen**: elige tu bucket de S3 de la lista (el que termina en `.s3.us-east-1.amazonaws.com`, no el que pone `s3-website`).
3. **Acceso al origen**: elige **Configuración de control de acceso de origen** (*Origin Access Control*, **OAC**) y crea uno con los valores por defecto. Así, CloudFront firma sus peticiones a S3 y solo él puede leer el bucket.
4. **Política de protocolo del visor**: **Redirigir HTTP a HTTPS**.
5. **Objeto raíz predeterminado**: `index.html`. Es el archivo que se sirve cuando alguien entra a `/`.
6. Si te pregunta por **WAF** (el cortafuegos web), para practicar puedes no activarlo; en producción conviene estudiarlo.
7. Crea la distribución.

> La consola de CloudFront cambia a menudo: los nombres de las opciones pueden variar un poco, pero los conceptos (origen, OAC, redirigir a HTTPS, objeto raíz) son siempre los mismos. Si al crear la distribución te ofrece un **plan de precio fijo** o el pago por uso, revisa la página de precios de CloudFront antes de elegir.

### La política del bucket para CloudFront

CloudFront te mostrará un aviso para **copiar la política** del bucket. Pégala en **S3 → tu bucket → Permisos → Política del bucket**. Es algo así:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontServicePrincipal",
      "Effect": "Allow",
      "Principal": { "Service": "cloudfront.amazonaws.com" },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::web-tunombre-2026/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "arn:aws:cloudfront::123456789012:distribution/E1ABCDEF2GHIJK"
        }
      }
    }
  ]
}
```

Compárala con la del post de S3: antes el `Principal` era `"*"` (cualquiera). Ahora es **el servicio CloudFront**, y la `Condition` dice que **solo tu distribución**. Nadie más puede leer el bucket.

Tras unos minutos, la distribución pasa a **Habilitada** y tienes una URL como `https://d1234abcd.cloudfront.net`. Ábrela: **tu web con HTTPS**.

## Paso 3: las rutas de una SPA

Si tu web es una SPA (React Router, Vue Router), entra directamente a una ruta como `https://d1234abcd.cloudfront.net/productos/3`. Verás un error **403** en XML.

¿Por qué 403 y no 404? Porque el archivo `productos/3` no existe en el bucket y, como CloudFront no tiene permiso para **listar** el bucket, S3 responde "prohibido" en vez de "no existe".

La solución es decirle a CloudFront: "si S3 responde 403 o 404, sirve `index.html` con código 200", y que el router de tu app decida qué mostrar:

1. En la distribución → pestaña **Páginas de error** → **Crear respuesta de error personalizada**.
2. **Código de error HTTP**: `403`. **Personalizar respuesta**: sí. **Ruta**: `/index.html`. **Código de respuesta**: `200`.
3. Repite lo mismo para el `404`.

Si tu web **no** es una SPA (HTML normal con varias páginas), en vez de eso sirve tu `/404.html` con código `404`.

## Paso 4: tu dominio y el certificado

Para usar `www.tuweb.com` necesitas dos cosas: un **certificado** (para el HTTPS de ese dominio) y un **registro DNS** que apunte a CloudFront.

### El certificado con ACM

**ACM** (*AWS Certificate Manager*) da certificados gratuitos para usar con servicios de AWS.

> ⚠️ Para CloudFront, el certificado **tiene que crearse en la región `us-east-1`** (Virginia del Norte), aunque tu bucket esté en otra. Es el error más típico: si lo creas en otra región, no aparecerá al configurar la distribución.

1. Cambia la región a **us-east-1** y busca **Certificate Manager** → **Solicitar** → **Certificado público**.
2. **Nombres de dominio**: `tuweb.com` y `www.tuweb.com`.
3. **Validación**: **DNS**.
4. ACM te da un registro **CNAME** que debes añadir en el DNS de tu dominio para demostrar que es tuyo. Si el dominio está en **Route 53**, hay un botón **Crear registros en Route 53** que lo hace por ti.
5. Espera a que el estado pase a **Emitido** (de unos minutos a un rato).

### Conectar el dominio

1. En tu distribución → **Editar configuración**:
   - **Nombres de dominio alternativos**: `tuweb.com` y `www.tuweb.com`.
   - **Certificado SSL personalizado**: el que acabas de crear.
2. En **Route 53** → tu zona alojada → **Crear registro**:
   - Nombre: `www`. Tipo: **A**. Activa **Alias** y elige **Alias para la distribución de CloudFront** → tu distribución.
   - Repite con el nombre vacío (el dominio raíz, `tuweb.com`).

Si tu dominio está en otro proveedor (Namecheap, GoDaddy, Cloudflare...), crea un registro **CNAME** de `www` a `d1234abcd.cloudfront.net`. El dominio raíz sin `www` no admite CNAME en la mayoría de proveedores; algunos tienen un tipo especial (ALIAS, ANAME o "CNAME flattening"), y si no, puedes redirigir `tuweb.com` a `www.tuweb.com`.

## Paso 5: la caché y los despliegues

CloudFront guarda tus archivos en caché. Genial para la velocidad, pero tiene un efecto secundario: **despliegas una versión nueva y sigues viendo la vieja**.

### Por qué Vite lo pone fácil

Mira los archivos que genera `npm run build` con Vite:

```bash
dist/
├── index.html
└── assets/
    ├── index-B7xK2pQ9.js
    └── index-D4mN8rT1.css
```

Los archivos de `assets/` llevan un **hash** en el nombre que cambia cada vez que cambia su contenido. Así que:

- Los archivos de **`assets/`** pueden guardarse en caché **para siempre**: si cambian, tendrán otro nombre.
- **`index.html`** **no** debe guardarse en caché: es el que dice qué archivos de `assets/` cargar.

Eso se le indica a CloudFront (y al navegador) con la cabecera **`Cache-Control`**, que puedes fijar al subir los archivos:

```bash
# 1. Los assets con hash: caché de un año, "immutable" (nunca cambian)
aws s3 sync dist/assets s3://web-tunombre-2026/assets --delete \
  --cache-control "public, max-age=31536000, immutable"

# 2. El resto (index.html, favicon...): que siempre se revalide
aws s3 sync dist/ s3://web-tunombre-2026 --delete --exclude "assets/*" \
  --cache-control "no-cache"
```

`no-cache` no significa "no guardar", sino "guárdalo, pero pregunta siempre si hay una versión nueva antes de usarlo".

### Invalidaciones

Si aun así necesitas que CloudFront olvide algo ya, crea una **invalidación**:

```bash
aws cloudfront create-invalidation --distribution-id E1ABCDEF2GHIJK --paths "/index.html"
```

O todo, con `"/*"`. Cada ruta que invalidas cuenta, y hay un número de rutas gratis al mes; `"/*"` cuenta como una sola ruta. Con las cabeceras de caché bien puestas, casi no te hará falta.

### Un script de despliegue completo

```bash
#!/usr/bin/env bash
set -e  # si un comando falla, se detiene el script

BUCKET=web-tunombre-2026
DISTRIBUCION=E1ABCDEF2GHIJK

npm run build
aws s3 sync dist/assets "s3://$BUCKET/assets" --delete --cache-control "public, max-age=31536000, immutable"
aws s3 sync dist/ "s3://$BUCKET" --delete --exclude "assets/*" --cache-control "no-cache"
aws cloudfront create-invalidation --distribution-id "$DISTRIBUCION" --paths "/index.html"
```

En el post de desplegar desde GitHub Actions con OIDC, este mismo script se ejecuta solo en cada `push` a `main`.

## Tu turno

1. Crea una distribución de CloudFront delante de tu bucket con OAC, y deja el bucket **privado**.
2. Comprueba que la URL de S3 directa da error y que la de CloudFront funciona con HTTPS.
3. Configura las respuestas de error para tu SPA y entra directamente a una ruta interna.
4. Despliega un cambio con el script de arriba y comprueba en las herramientas de desarrollo del navegador (pestaña **Red**) la cabecera `Cache-Control` de `index.html` y de un archivo de `assets/`.
5. Reto: si tienes un dominio, conéctalo con ACM y Route 53.

## Errores comunes

- **El certificado no aparece en CloudFront**: lo creaste en otra región. Tiene que estar en **us-east-1**.
- **403 al entrar a la raíz**: falta el **objeto raíz predeterminado** (`index.html`) o la política del bucket.
- **403 en las rutas de la SPA**: faltan las respuestas de error personalizadas.
- **Elegir el origen `s3-website`** en vez del bucket: con el endpoint de sitio web no se puede usar OAC y el bucket tendría que ser público.
- **No ver los cambios tras desplegar**: `index.html` está en caché. Usa `no-cache` en él o invalídalo.
- **Esperar que todo cambie al instante**: crear o modificar una distribución tarda unos minutos en llegar a todo el mundo.

## Para profundizar

- [Restringir el acceso a un origen de S3 con OAC (documentación oficial, en inglés)](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
- [Requisitos de certificados para CloudFront (documentación oficial, en inglés)](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html)

En resumen: **CloudFront** es la **CDN** de AWS: copia tu web en servidores de todo el mundo y te da **HTTPS**. Ponlo delante de un **bucket privado** con **OAC**, usa `index.html` como **objeto raíz** y como respuesta a los errores 403/404 si es una SPA. Para tu dominio, crea el certificado en **ACM en us-east-1** y un registro **Alias** en **Route 53**. Y para desplegar sin sorpresas: **caché larga** para los assets con hash, **`no-cache`** para `index.html` e **invalidaciones** solo cuando hagan falta.
