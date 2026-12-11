---
title: '¿Qué pasa cuando escribes una URL y pulsas Enter? Una petición HTTP de principio a fin'
description: 'DNS, TCP, TLS, la petición HTTP, el servidor, la base de datos, la respuesta y el renderizado en el navegador: el viaje completo de una petición explicado paso a paso. Y una de las preguntas más clásicas de las entrevistas.'
date: 2026-12-11
series: backend
tags: [Backend, HTTP, Fundamentos]
draft: false
---

"¿Qué pasa cuando escribes `mitienda.com` en el navegador y pulsas Enter?" es una de las preguntas más clásicas de las entrevistas técnicas. Y no es casualidad: para responderla bien tienes que entender **cómo funciona la web**, desde la red hasta el servidor y de vuelta al navegador.

Vamos a seguir el viaje completo. Si todavía no tienes claro qué son HTTP y JSON, lee antes **APIs, HTTP y JSON explicados con un restaurante**.

## El mapa del viaje

```text
1. URL         → el navegador entiende qué le pides
2. DNS         → traduce el dominio a una dirección IP
3. TCP         → abre una conexión con el servidor
4. TLS         → la cifra (el candado de HTTPS)
5. Petición    → el navegador envía "GET /"
6. Servidor    → procesa la petición (y quizá consulta una base de datos)
7. Respuesta   → el servidor devuelve HTML con un código de estado
8. Renderizado → el navegador convierte el HTML en lo que ves
```

## 1. El navegador interpreta la URL

```text
https://mitienda.com:443/productos?categoria=zapatillas#ofertas
└─┬─┘   └────┬────┘ └┬┘ └───┬───┘ └─────────┬────────┘ └──┬──┘
protocolo  dominio  puerto  ruta         query           fragmento
```

- Si escribes algo que no parece una URL ("zapatillas baratas"), el navegador lo manda al buscador.
- Si no pones protocolo, el navegador asume `https://` (los navegadores modernos lo prefieren).
- El **fragmento** (`#ofertas`) **nunca se envía al servidor**: lo usa solo el navegador para saltar a una parte de la página.

## 2. DNS: del nombre a la dirección IP

Los ordenadores se comunican con **direcciones IP** (como `104.21.32.15`), no con nombres. El **DNS** (*Domain Name System*) es la "agenda de contactos" de internet: traduce `mitienda.com` a su IP.

El navegador busca la respuesta en orden, y se detiene en cuanto la encuentra:

1. **Su propia caché** (si visitaste la web hace poco).
2. **La caché del sistema operativo.**
3. **El servidor DNS** configurado (el de tu proveedor de internet, o uno público), que a su vez puede preguntar a otros servidores hasta encontrar al que conoce la respuesta.

Cada respuesta tiene un tiempo de vida (**TTL**) durante el cual se guarda en caché. Por eso, cuando cambias el DNS de un dominio, el cambio puede tardar en verse en todas partes.

## 3. TCP: abrir la conexión

Con la IP, el navegador abre una conexión **TCP** con el servidor, normalmente en el **puerto 443** (HTTPS) o el 80 (HTTP). TCP garantiza que los datos lleguen **completos y en orden**.

Para abrirla se hace el famoso ***three-way handshake*** (saludo en tres pasos):

```text
Navegador → Servidor:  SYN      ("¿Hablamos?")
Servidor  → Navegador: SYN-ACK  ("Sí, hablemos")
Navegador → Servidor:  ACK      ("Perfecto")
```

> Con **HTTP/3**, en lugar de TCP se usa **QUIC** (sobre UDP), que combina la conexión y el cifrado en menos pasos. La idea general es la misma: establecer un canal fiable y seguro.

## 4. TLS: cifrar la conexión

En HTTPS, antes de enviar nada, navegador y servidor hacen un **handshake de TLS**:

- El servidor presenta su **certificado**, que demuestra que es realmente `mitienda.com` (firmado por una autoridad de certificación en la que el navegador confía).
- Acuerdan unas **claves de cifrado**.

Desde aquí, todo lo que viaja está **cifrado**: nadie en medio (la red wifi de una cafetería, por ejemplo) puede leerlo ni modificarlo. Es el candado que ves en la barra de direcciones.

## 5. La petición HTTP

Ahora sí, el navegador envía la petición:

```http
GET /productos?categoria=zapatillas HTTP/1.1
Host: mitienda.com
User-Agent: Mozilla/5.0 ...
Accept: text/html
Accept-Language: es-PE,es;q=0.9
Cookie: sesion=abc123
```

- **Método** (`GET`) y **ruta**.
- **Cabeceras** (*headers*): información extra, como el idioma preferido o las **cookies** que el navegador tiene guardadas para ese dominio.
- En un `POST` (un formulario, por ejemplo), además iría un **cuerpo** (*body*) con los datos.

## 6. El servidor procesa la petición

La petición suele pasar por varias capas antes de llegar a tu código:

```text
CDN → balanceador de carga → servidor web / proxy → tu aplicación → base de datos
```

- Un **CDN** (como Cloudflare o CloudFront) puede responder directamente si tiene una copia en caché, desde un servidor cercano al usuario.
- Un **balanceador de carga** reparte las peticiones entre varias copias de la aplicación.
- **Tu aplicación** (Express, Next.js, FastAPI...) busca qué ruta coincide, ejecuta los middlewares (autenticación, logs), consulta la **base de datos** y prepara la respuesta.

```js
app.get('/productos', async (req, res) => {
  const productos = await db.productos.buscarPorCategoria(req.query.categoria)
  res.render('productos', { productos })
})
```

## 7. La respuesta

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=60
Set-Cookie: visto=1; Secure; HttpOnly

<!DOCTYPE html>
<html lang="es">
  ...
```

- El **código de estado**: `200` (bien), `301`/`308` (redirección), `404` (no existe), `500` (error del servidor)...
- **Cabeceras de respuesta**: el tipo de contenido, cuánto tiempo puede guardarse en caché, cookies nuevas...
- El **cuerpo**: en este caso, el HTML.

La conexión **se reutiliza** para las siguientes peticiones al mismo servidor, para no repetir los pasos 3 y 4.

## 8. El navegador renderiza la página

Con el HTML en la mano, el navegador:

1. **Construye el DOM** leyendo el HTML.
2. Encuentra **más recursos** (CSS, JavaScript, imágenes, fuentes) y **hace una petición por cada uno**: el viaje se repite muchas veces (aunque DNS, TCP y TLS ya están hechos si es el mismo dominio).
3. **Construye el CSSOM** con el CSS.
4. Ejecuta el **JavaScript** (cómo y cuándo depende de `async` y `defer`, que tiene su propio post).
5. Calcula el **layout**: dónde va y cuánto mide cada elemento.
6. **Pinta** los píxeles en la pantalla.

Y, si la página usa JavaScript para pedir datos (`fetch`), cada una de esas peticiones hace su propio viaje.

## La respuesta corta para una entrevista

> "El navegador interpreta la URL y resuelve el dominio a una IP con DNS. Abre una conexión TCP con el servidor y, al ser HTTPS, negocia TLS para cifrarla. Envía la petición HTTP con el método, la ruta y las cabeceras. El servidor, a veces detrás de un CDN y un balanceador, la procesa, consulta lo que necesite y responde con un código de estado, cabeceras y el HTML. El navegador construye el DOM y el CSSOM, descarga el resto de recursos, ejecuta el JavaScript y pinta la página."

Y luego **profundiza en la parte que mejor conozcas**: si eres frontend, el renderizado; si eres backend, lo que pasa en el servidor.

## Errores comunes

- **Pensar que el fragmento (`#...`) llega al servidor.**
- **Olvidar el DNS** o creer que siempre se consulta desde cero (hay cachés en varios niveles).
- **Confundir HTTP con HTTPS**: HTTPS es HTTP **dentro de** una conexión cifrada con TLS.
- **Pensar que la página es una sola petición**: una web típica hace decenas.

## Para profundizar

- En este blog: **APIs, HTTP y JSON explicados con un restaurante**, **Node.js desde cero** y **async y defer: cómo cargar JavaScript sin bloquear la página**.

En resumen: al pulsar Enter, el navegador interpreta la URL, resuelve el dominio con **DNS**, abre una conexión **TCP**, la cifra con **TLS**, envía la **petición HTTP**, el **servidor** la procesa y devuelve una **respuesta** con código de estado, cabeceras y HTML, y el navegador **renderiza** la página pidiendo el resto de recursos. Entender este viaje te ayuda a depurar, a optimizar y a brillar en las entrevistas.
