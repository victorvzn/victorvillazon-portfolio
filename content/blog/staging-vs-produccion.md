---
title: 'Desarrollo, staging y producción: para qué sirve cada entorno'
description: 'Por qué no se prueba directamente en producción, qué es un entorno de staging, cómo se configuran los entornos con variables de entorno y qué son las preview deployments y los feature flags.'
date: 2026-12-19
series: devops
tags: [DevOps, Buenas prácticas]
draft: false
---

En tu primer trabajo vas a oír frases como "eso ya está en staging", "no lo subas a prod todavía" o "en local funciona, pero en staging no". Son nombres de **entornos**: copias de la misma aplicación que se usan para cosas distintas.

## Los tres entornos clásicos

| Entorno | Para qué | Quién lo usa | Datos |
| --- | --- | --- | --- |
| **Desarrollo** (local, *dev*) | Programar y probar mientras trabajas | Tú, en tu ordenador | Falsos o de prueba |
| **Staging** (pre-producción, *pre-prod*, *QA*) | Probar la versión casi final en un entorno lo más parecido posible a producción | El equipo, QA, a veces el cliente | De prueba, con forma realista |
| **Producción** (*prod*) | La aplicación real | Los usuarios | Reales |

## Por qué no probar directamente en producción

Porque en producción hay **usuarios reales**, **dinero real** y **datos reales**. Un error ahí significa clientes que no pueden comprar, correos enviados a miles de personas por error o datos borrados.

Y porque "en mi máquina funciona" no garantiza nada. Tu ordenador es distinto del servidor: otro sistema operativo, otras versiones, otras variables, otros datos. **Staging** existe para encontrar esos problemas **antes** de que los encuentren los usuarios.

## Qué tiene que tener un buen staging

- **Lo más parecido posible a producción**: mismo tipo de servidor, mismas versiones, misma configuración (salvo los secretos).
- **Su propia base de datos**, separada de la de producción. Nunca apuntes staging a la base de datos real.
- **Servicios externos en modo prueba**: pagos en modo *sandbox* o *test*, correos que no lleguen a clientes reales.
- **Datos realistas pero no reales**: si copias datos de producción, anonimízalos (sin nombres, correos ni teléfonos reales).

## Cómo sabe la aplicación en qué entorno está

Con **variables de entorno**. El código es **el mismo** en todos los entornos; lo que cambia es la configuración:

```bash
# .env.development (tu ordenador)
DATABASE_URL=postgres://localhost:5432/tienda_dev
PAGOS_API_KEY=sk_test_...
APP_URL=http://localhost:3000

# Staging (configurado en la plataforma)
DATABASE_URL=postgres://staging-db.../tienda_staging
PAGOS_API_KEY=sk_test_...
APP_URL=https://staging.mitienda.com

# Producción (configurado en la plataforma)
DATABASE_URL=postgres://prod-db.../tienda
PAGOS_API_KEY=sk_live_...
APP_URL=https://mitienda.com
```

```js
const db = conectar(process.env.DATABASE_URL)
```

Reglas de oro:

- **Nunca** escribas valores de producción en el código.
- **Nunca** subas archivos `.env` con secretos al repositorio.
- **Valida las variables al arrancar**: si falta una, la aplicación debe fallar con un mensaje claro, no a mitad de una compra. (Lo vimos con Zod en **Zod avanzado: transform, pipe, uniones discriminadas y variables de entorno**).

## El flujo típico de un cambio

```text
Tu rama  ──PR──→  main  ──deploy──→  staging  ──aprobación──→  producción
   │                │                   │                          │
 tests en       tests y              pruebas del               usuarios
 local          revisión             equipo / QA               reales
```

1. Desarrollas en **tu rama**, en local.
2. Abres un **pull request**: el CI ejecuta los tests y alguien revisa el código.
3. Al fusionar, se despliega **automáticamente a staging**.
4. Se prueba en staging (a mano, con tests automáticos de punta a punta o ambas).
5. Se **promueve a producción**: automáticamente o con una aprobación.

Cada empresa lo adapta: algunas tienen más entornos (QA, UAT, *sandbox*), otras despliegan directamente a producción desde `main` con muchos tests automáticos.

## Preview deployments: un entorno por pull request

Plataformas como **Vercel**, **Netlify** o **Render** crean automáticamente una **URL de previsualización para cada pull request**. El equipo de diseño o producto puede ver el cambio funcionando **antes de fusionarlo**, sin montar nada.

Es como tener un mini-staging para cada cambio. Si tu plataforma lo ofrece, úsalo.

## Feature flags: publicar sin activar

Un **feature flag** es un interruptor que activa o desactiva una funcionalidad **sin volver a desplegar**:

```js
if (flags.nuevoCheckout) {
  return <CheckoutNuevo />
}
return <Checkout />
```

Permite cosas muy útiles:

- **Publicar código a medias** en producción, desactivado, sin ramas eternas.
- **Activar una funcionalidad para un porcentaje de usuarios** y ver si da problemas.
- **Apagarla al instante** si algo sale mal, sin hacer *rollback*.

Pueden ser tan simples como una variable de entorno o tan completos como un servicio dedicado.

## Cuando algo sale mal en producción

- **Rollback**: volver a la versión anterior. Las plataformas modernas lo permiten con un clic. Ten claro **cómo se hace antes** de necesitarlo.
- **Monitorización y logs**: para enterarte de que algo falla antes que tus usuarios (lo vemos en **Logs en producción**).
- **No arreglar a ciegas en producción**: reproduce el problema en local o en staging.

## Errores comunes

- **Staging apuntando a la base de datos de producción.**
- **Claves de pago reales** (`live`) en staging o en local.
- **Staging muy distinto de producción**: entonces no sirve para encontrar problemas.
- **Copiar datos reales de clientes** a staging sin anonimizar.
- **Probar "solo un momento" en producción.**
- **No saber cómo hacer rollback** hasta el día en que lo necesitas.

## Para profundizar

- En esta serie: **CI/CD con GitHub Actions**, **Logs en producción** e **Infraestructura como código**.

En resumen: **desarrollo** es para programar, **staging** para probar en condiciones casi reales y **producción** para los usuarios. El código es el mismo y la configuración cambia con **variables de entorno**. Mantén staging **parecido a producción pero con datos y servicios de prueba**, aprovecha las **preview deployments** y los **feature flags**, y ten siempre claro cómo hacer **rollback**.
