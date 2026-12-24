---
title: 'AWS RDS: tu base de datos PostgreSQL gestionada (y bien protegida)'
description: 'Qué es RDS y qué hace por ti, cómo crear una base de datos PostgreSQL, por qué no debe ser pública, VPC y grupos de seguridad explicados, conectarte desde tu código con pg y SSL, copias de seguridad, Multi-AZ y cómo no pagar de más.'
date: 2026-12-24
series: devops
tags: [AWS, RDS, PostgreSQL, Bases de datos, Intermedio]
draft: false
---

La mayoría de las apps que vas a encontrar en un equipo guardan sus datos en una base de datos **SQL**: PostgreSQL o MySQL. Y en AWS, esa base de datos suele vivir en **RDS** (*Relational Database Service*).

Podrías instalar PostgreSQL en un servidor tú mismo, pero entonces tendrías que encargarte de actualizarlo, hacer copias de seguridad, vigilar el disco, recuperarlo si el servidor muere... RDS hace todo eso por ti. Tú solo usas la base de datos.

## Qué hace RDS por ti

| Tarea | Sin RDS | Con RDS |
| --- | --- | --- |
| Instalar PostgreSQL | Tú | AWS |
| Parches de seguridad | Tú | AWS, en una ventana de mantenimiento que eliges |
| Copias de seguridad | Scripts tuyos | Automáticas, cada día |
| Restaurar a "ayer a las 15:42" | Difícil | Unos clics (*point-in-time recovery*) |
| Si se rompe el servidor | Tu problema | Con Multi-AZ, cambia solo a una copia |
| Diseñar tablas, escribir consultas, índices | Tú | **Tú** (eso no cambia) |

RDS admite varios motores: **PostgreSQL**, **MySQL**, **MariaDB**, SQL Server y Oracle. AWS tiene además **Aurora**, su versión compatible con PostgreSQL y MySQL, más escalable (y más cara). Hoy usaremos PostgreSQL.

## Antes de crear nada: la red

Una base de datos con los datos de tus usuarios **no debe estar abierta a internet**. Para entender cómo se protege en AWS necesitas tres conceptos:

- **VPC** (*Virtual Private Cloud*): tu red privada dentro de AWS. Cada cuenta tiene una VPC por defecto en cada región.
- **Subred**: un trozo de la VPC. Las **públicas** pueden comunicarse con internet; las **privadas**, no directamente.
- **Grupo de seguridad** (*security group*): un **cortafuegos** que se pone a cada recurso. Dice quién puede conectarse y a qué puerto.

La arquitectura habitual en un equipo:

```bash
Internet → [subred pública] Tu API (Lambda, ECS, EC2) → [subred privada] RDS
```

Y el grupo de seguridad de RDS dice: "solo acepto conexiones al puerto **5432** (el de PostgreSQL) que vengan del grupo de seguridad **de la API**". Ni tú desde tu casa, ni nadie desde internet.

## Paso 1: crear la base de datos

> ⚠️ RDS **cobra por cada hora que la base de datos está encendida**, la uses o no. Revisa qué cubre el plan gratuito de tu cuenta y **bórrala al terminar de practicar**. Tu presupuesto de gasto cero te avisará si se te olvida.

1. En la consola, busca **RDS** → **Crear base de datos**.
2. **Método**: **Creación estándar** (así ves todas las opciones).
3. **Motor**: **PostgreSQL**, la versión más reciente.
4. **Plantilla**: **Capa gratuita** si aparece, o **Desarrollo y pruebas**.
5. **Identificador**: `tienda-dev`.
6. **Credenciales**: usuario maestro `postgres`. En **Administración de credenciales**, elige **Administrada en AWS Secrets Manager**: AWS genera una contraseña segura y la guarda cifrada (lo verás en el post de secretos). Así no la apuntas en ningún sitio.
7. **Clase de instancia**: la más pequeña disponible, por ejemplo `db.t4g.micro`.
8. **Almacenamiento**: 20 GB de uso general (gp3). Desactiva el **escalado automático del almacenamiento** para practicar.
9. **Conectividad**:
   - **VPC**: la predeterminada.
   - **Acceso público**: **No**.
   - **Grupo de seguridad**: crea uno nuevo, `rds-tienda-dev`.
10. **Configuración adicional**: **Nombre de base de datos inicial**: `tienda`. Deja las copias de seguridad automáticas activadas.
11. **Crear base de datos**.

Tarda unos minutos. Cuando el estado sea **Disponible**, en la pestaña **Conectividad y seguridad** verás el **punto de enlace** (*endpoint*): `tienda-dev.abc123xyz.us-east-1.rds.amazonaws.com`. Es el "host" al que te conectarás.

## Paso 2: ¿cómo me conecto si no es pública?

Esta es la pregunta de todo el mundo el primer día. Opciones, de la más rápida a la más profesional:

**1. Desde un recurso de AWS en la misma VPC** (lo normal en producción): tu Lambda, contenedor de ECS o servidor EC2. Añade una regla al grupo de seguridad `rds-tienda-dev`:

- **Tipo**: PostgreSQL (puerto 5432).
- **Origen**: el **grupo de seguridad** de tu API (no una IP).

**2. Desde tu ordenador, a través de un servidor intermedio**: se usa **AWS Systems Manager Session Manager** con *port forwarding* (redirección de puertos) a través de una pequeña instancia EC2 dentro de la VPC. Abres un "túnel" y tu ordenador ve la base de datos en `localhost:5432`, sin abrir nada a internet. Es lo que hacen muchos equipos para consultar la base de datos de desarrollo.

**3. Solo para practicar**: marcar **Acceso público: Sí** y en el grupo de seguridad permitir el puerto 5432 **solo desde tu IP** (la opción **Mi IP** del origen). Funciona, pero nunca lo hagas con datos reales y quítalo al terminar.

## Paso 3: conectar desde Node.js

Con la librería `pg`:

```bash
npm install pg
```

```js
// db.mjs
import pg from 'pg'

const pool = new pg.Pool({
  host: process.env.DB_HOST,       // el endpoint de RDS
  port: 5432,
  database: 'tienda',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: true },
  max: 5                           // máximo de conexiones abiertas a la vez
})

const { rows } = await pool.query('SELECT now() AS hora, version()')
console.log(rows[0])

await pool.end()
```

Dos detalles importantes:

- **SSL**: las versiones recientes de PostgreSQL en RDS **exigen conexiones cifradas** por defecto. Si te conectas sin SSL, verás un error como `no pg_hba.conf entry ... no encryption`. Si `rejectUnauthorized: true` falla porque Node no reconoce el certificado, descarga el **paquete de certificados de RDS** (`global-bundle.pem`) de la documentación oficial y pásalo como `ca`.
- **Un pool de conexiones**: abrir una conexión a PostgreSQL es lento, así que se reutilizan. `pg.Pool` lo hace por ti.

Los datos de conexión van en **variables de entorno** o, mejor, en **Secrets Manager**. Nunca en el código.

## Lambda + RDS: cuidado con las conexiones

PostgreSQL admite un número **limitado** de conexiones simultáneas (con una instancia pequeña, del orden de decenas). Si tu Lambda recibe un pico de tráfico, AWS puede ejecutar cientos de copias a la vez, cada una con su conexión, y la base de datos dirá `too many connections`.

Soluciones:

- **RDS Proxy**: un intermediario que reparte pocas conexiones reales entre muchas Lambdas.
- **Limitar la concurrencia** de la Lambda.
- Usar una base de datos pensada para serverless (DynamoDB, o servicios que se conectan por HTTP).

Con un servidor o contenedores (ECS), que mantienen un pool fijo, el problema es mucho menor.

## Copias de seguridad, Multi-AZ y réplicas

- **Copias automáticas**: RDS hace una copia diaria y guarda los cambios, así puedes **restaurar a cualquier segundo** dentro del periodo de retención (por ejemplo, 7 días). Restaurar crea una base de datos **nueva**; no sobrescribe la actual.
- **Instantáneas** (*snapshots*) manuales: copias que guardas tú, por ejemplo antes de una migración arriesgada. Se quedan hasta que las borres (y cuestan almacenamiento).
- **Multi-AZ**: RDS mantiene una copia exacta en otra **zona de disponibilidad** (otro centro de datos de la región). Si la principal falla, cambia sola en uno o dos minutos. Es lo habitual en **producción**; en desarrollo no suele hacer falta (cuesta el doble).
- **Réplicas de lectura**: copias de solo lectura para repartir la carga de muchas consultas.

## Cómo no pagar de más

- **Borra** la base de datos cuando termines de practicar. Al borrarla, te pregunta si quieres una instantánea final: para prácticas, no.
- **Detener** la base de datos ahorra el cómputo, pero **RDS la vuelve a encender sola a los 7 días**. No sirve como "apagado permanente".
- El almacenamiento, las instantáneas y las **IPv4 públicas** se cobran aparte.
- Para desarrollo, usa la instancia más pequeña y sin Multi-AZ.

## Tu turno

1. Crea la base de datos `tienda-dev` con la contraseña en Secrets Manager y **sin acceso público**.
2. Busca en **Secrets Manager** el secreto que creó RDS y mira qué contiene (botón **Recuperar valor del secreto**).
3. Para practicar, actívale el acceso público solo desde tu IP y conéctate con el script de Node.js (o con un cliente como DBeaver o pgAdmin). Crea una tabla `productos` e inserta un par de filas.
4. Haz una instantánea manual y mira cuánto ocupa.
5. Quita el acceso público y **borra** la base de datos (y la instantánea) al terminar.

## Errores comunes

- **Base de datos pública con el puerto 5432 abierto a `0.0.0.0/0`** (todo internet). Los bots la encontrarán.
- **El código no conecta y se queda esperando** (*timeout*): casi siempre es el **grupo de seguridad** que no permite el origen, o la base de datos no es accesible desde donde estás.
- **Error de SSL**: activa `ssl` en la conexión.
- **`too many connections`** con Lambda: usa RDS Proxy o limita la concurrencia.
- **Detenerla y olvidarse**: vuelve a arrancar sola a los 7 días.
- **Contraseña en el código o en el repo.** Usa Secrets Manager.

## Para profundizar

- [Crear y conectarse a una base de datos PostgreSQL en RDS (documentación oficial, en inglés)](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html)
- [Usar SSL con PostgreSQL en RDS (documentación oficial, en inglés)](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html)

En resumen: **RDS** te da PostgreSQL (o MySQL) **gestionado**: AWS se encarga de instalarlo, parchearlo y hacer **copias de seguridad**, y tú diseñas las tablas y las consultas. Créala **sin acceso público** y protégela con un **grupo de seguridad** que solo acepte conexiones de tu API. Conéctate con un **pool** y **SSL**, guarda la contraseña en **Secrets Manager**, usa **Multi-AZ** en producción y **bórrala** cuando termines de practicar, porque cobra por hora.
