---
title: 'Cómo guardar contraseñas de forma segura: hash, sal y por qué nunca en texto plano'
description: 'Las contraseñas no se guardan, ni se cifran: se hashean con algoritmos lentos como Argon2, bcrypt o scrypt. Qué es un hash, qué es la sal, por qué SHA-256 no sirve para esto y cómo hacerlo bien en Node.js paso a paso.'
date: 2026-12-11
series: seguridad
tags: [Seguridad, Backend, Node.js]
draft: false
---

Tarde o temprano vas a construir un registro de usuarios con contraseña. Y hay una pregunta que tienes que responder bien desde el primer día: **¿cómo la guardo en la base de datos?**

Spoiler: **nunca tal cual**. Vamos a ver por qué, qué hacer en su lugar y cómo hacerlo en Node.js.

## El peor caso: texto plano

```text
| email             | password      |
| ana@ejemplo.com   | Lima2026!     |
| luis@ejemplo.com  | futbol123     |
```

Si alguien consigue acceso a la base de datos (un fallo de seguridad, una copia de seguridad olvidada, un empleado curioso), **tiene todas las contraseñas**. Y como mucha gente repite contraseñas, también tiene acceso a su correo, su banco y sus redes sociales.

Las filtraciones de bases de datos pasan constantemente, también a empresas grandes. Tienes que diseñar pensando en que **algún día puede pasarte**.

## ¿Y si las cifro?

Cifrar tampoco es la solución. El cifrado **tiene vuelta atrás**: con la clave, se recupera la contraseña. Y si el atacante consigue la base de datos, es bastante probable que también consiga la clave (suele estar en el mismo servidor).

Además, **no necesitas saber la contraseña** de tus usuarios. Solo necesitas **comprobar** que la que escriben al iniciar sesión es la correcta. Para eso existe el **hash**.

## Qué es un hash

Una **función hash** convierte cualquier texto en una "huella" de tamaño fijo, y **no tiene vuelta atrás**:

```text
"Lima2026!"   →  hash  →  "8f3c2a..."
"Lima2026?"   →  hash  →  "1b9e7d..."   (un cambio mínimo, un resultado totalmente distinto)
```

- El mismo texto **siempre** da el mismo hash.
- Desde el hash **no se puede** obtener el texto original.

Así que guardas el hash. Cuando el usuario inicia sesión, **hasheas lo que escribe y lo comparas** con el hash guardado. Si coinciden, la contraseña es correcta, y **nunca la guardaste**.

Si quieres la diferencia completa entre cifrar y hashear, la tienes en **Cifrado AES y RSA: la diferencia explicada sin matemáticas**.

## Problema 1: las tablas precalculadas

Si dos usuarios tienen la contraseña `futbol123`, tendrán **el mismo hash**. Y los atacantes tienen **tablas gigantes** con los hashes de millones de contraseñas comunes ya calculados: solo tienen que buscar tu hash en la tabla.

**Solución: la sal.** Una **sal** (*salt*) es un valor aleatorio, distinto para cada usuario, que se mezcla con la contraseña antes de hashearla:

```text
hash("futbol123" + "x9$Kq2")  →  "a71f..."   (Ana)
hash("futbol123" + "Pm4!zR")  →  "e02c..."   (Luis)
```

Misma contraseña, hashes distintos. Las tablas precalculadas dejan de servir. La sal **no es secreta**: se guarda junto al hash.

## Problema 2: los ordenadores son muy rápidos

Algoritmos como **SHA-256** están diseñados para ser **rápidos**. Eso es bueno para verificar archivos, pero malo para contraseñas: una tarjeta gráfica puede probar **miles de millones** de contraseñas por segundo contra un hash SHA-256.

**Solución: algoritmos lentos a propósito.** Los algoritmos de hash de contraseñas están diseñados para ser **costosos** de calcular (y algunos, para necesitar mucha memoria, lo que complica usar hardware especializado). Para tu servidor, hashear una contraseña al iniciar sesión tarda unas décimas de segundo: imperceptible. Para un atacante que quiere probar miles de millones, es un muro.

## Los algoritmos correctos

| Algoritmo | Nota |
| --- | --- |
| **Argon2id** | La recomendación principal actual. Ganó la Password Hashing Competition |
| **scrypt** | Muy bueno. Viene **incluido en Node.js** (`node:crypto`) |
| **bcrypt** | Veterano y muy usado; sigue siendo aceptable. Solo tiene en cuenta los primeros 72 bytes de la contraseña |
| ~~MD5, SHA-1, SHA-256~~ | ❌ **Nunca** para contraseñas (son rápidos), aunque les añadas sal |

Todos ellos **generan e incluyen la sal automáticamente**: no tienes que gestionarla tú.

## En Node.js con argon2

```bash
npm install argon2
```

```js
import argon2 from 'argon2'

// Al registrarse
const hash = await argon2.hash('Lima2026!') // usa Argon2id por defecto
console.log(hash)
// $argon2id$v=19$m=65536,t=3,p=4$c2FsdGFsZWF0b3JpYQ$hNvF...

// Al iniciar sesión
const esCorrecta = await argon2.verify(hash, 'Lima2026!')
console.log(esCorrecta) // true
```

Fíjate en el resultado: el algoritmo, sus parámetros, la sal y el hash van **en el mismo texto**. Es lo único que guardas en la base de datos.

## Sin dependencias: scrypt de Node.js

Si no quieres instalar nada, `node:crypto` trae **scrypt**:

```js
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt)

export async function hashearContrasena(contrasena) {
  const sal = randomBytes(16).toString('hex')
  const derivada = await scryptAsync(contrasena, sal, 64)
  return `${sal}:${derivada.toString('hex')}`
}

export async function verificarContrasena(contrasena, guardado) {
  const [sal, hashHex] = guardado.split(':')
  const hashGuardado = Buffer.from(hashHex, 'hex')
  const derivada = await scryptAsync(contrasena, sal, 64)
  // Compara en tiempo constante para no dar pistas por el tiempo de respuesta
  return timingSafeEqual(hashGuardado, derivada)
}

const guardado = await hashearContrasena('Lima2026!')
console.log(await verificarContrasena('Lima2026!', guardado)) // true
console.log(await verificarContrasena('lima2026!', guardado)) // false
```

## El registro y el login completos

```js
app.post('/registro', async (req, res) => {
  const { email, password } = req.body
  // (aquí validarías el email y la longitud mínima de la contraseña)
  const hash = await argon2.hash(password)
  await db.usuarios.crear({ email, passwordHash: hash })
  res.status(201).json({ ok: true })
})

app.post('/login', async (req, res) => {
  const { email, password } = req.body
  const usuario = await db.usuarios.buscarPorEmail(email)

  const valido = usuario && await argon2.verify(usuario.passwordHash, password)
  if (!valido) {
    // El mismo mensaje en los dos casos: no reveles si el email existe
    return res.status(401).json({ error: 'Email o contraseña incorrectos' })
  }

  // ...crear la sesión o el token
  res.json({ ok: true })
})
```

## Más allá del hash

Guardar bien la contraseña es imprescindible, pero no es lo único:

- **Limita los intentos de login** (*rate limiting*) para frenar a quien prueba contraseñas una y otra vez.
- **Exige una longitud mínima** razonable (al menos 8 caracteres; mejor más) y permite contraseñas largas y frases. Las reglas tipo "una mayúscula, un número y un símbolo" ayudan menos de lo que parece.
- **Comprueba contraseñas filtradas**: servicios como *Have I Been Pwned* permiten saber si una contraseña aparece en filtraciones conocidas, sin enviarla completa.
- **Ofrece autenticación en dos pasos** (2FA) o **passkeys**.
- **Nunca registres contraseñas en los logs**, ni siquiera las incorrectas.
- **Nunca envíes la contraseña por correo.** Para recuperarla, envía un enlace de un solo uso que caduque.

Y si puedes, **no construyas la autenticación desde cero** en un proyecto real: usa una librería o un servicio probado (Auth.js, Better Auth, Clerk, Auth0, Supabase Auth...). Entender cómo funciona por dentro, como en este post, te ayuda a usarlos bien.

## Errores comunes

- **Guardar contraseñas en texto plano** "porque es un proyecto pequeño".
- **Cifrarlas** en lugar de hashearlas.
- **Usar MD5 o SHA-256**, con o sin sal.
- **Inventarte tu propio sistema** ("hasheo dos veces y le doy la vuelta").
- **Mensajes de error distintos** para "el email no existe" y "la contraseña es incorrecta": le dices a un atacante qué emails están registrados.
- **Comparar hashes con `===`** cuando implementas tú la verificación: usa `timingSafeEqual` (o la función `verify` de la librería).

## Para profundizar

- En esta serie: **Cifrado AES y RSA**, **JWT: autenticación vs autorización** y **Seguridad en el frontend: XSS, CSRF, tokens y buenas prácticas**.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

En resumen: las contraseñas **no se guardan ni se cifran: se hashean**. Usa un algoritmo **lento y con sal**: **Argon2id** (recomendado), **scrypt** (incluido en Node.js) o **bcrypt**. Nunca MD5 ni SHA-256. Guarda el resultado completo, verifica con la función de la librería y complementa con **límite de intentos, 2FA y mensajes de error que no revelen nada**.
