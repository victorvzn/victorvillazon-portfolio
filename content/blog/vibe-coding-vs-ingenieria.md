---
title: 'Vibe coding vs ingeniería de software: cuándo vale "dejar que la IA programe"'
description: 'Vibe coding es programar describiendo lo que quieres y aceptando lo que genera la IA sin mirar mucho el código. Cuándo es una gran idea, cuándo es peligroso y cómo pasar de un prototipo así a algo que se pueda mantener.'
date: 2026-12-16
series: ia
tags: [IA, Buenas prácticas]
draft: false
---

**Vibe coding** es un término que se popularizó en 2025 para describir una forma de programar: le dices a la IA lo que quieres en lenguaje natural, aceptas lo que genera **sin revisar mucho el código**, lo pruebas, y si algo falla le pegas el error y le pides que lo arregle. Te dejas llevar por las "vibras" en vez de entender cada línea.

Funciona sorprendentemente bien... a veces. En este post vemos cuándo es una gran herramienta y cuándo es una bomba de relojería.

## Cómo es el vibe coding

```text
Tú:  Hazme una app para llevar la cuenta de los gastos de mi viaje con amigos.
IA:  (genera la app)
Tú:  Que se pueda dividir un gasto entre algunas personas, no entre todas.
IA:  (cambia el código)
Tú:  Me da este error: (pegas el error)
IA:  (lo arregla)
Tú:  Perfecto, ¡funciona!
```

En ningún momento miraste el código. Y tienes una app funcionando en una tarde.

## Cuándo es una gran idea

- **Prototipos y pruebas de concepto**: ver rápido si una idea tiene sentido antes de invertir en ella.
- **Herramientas personales** que solo usas tú: un script para renombrar archivos, una página para llevar tus gastos.
- **Proyectos de fin de semana** y experimentos para aprender qué es posible.
- **Mostrar una idea** a otras personas: un prototipo funcional convence más que un documento.
- **Código desechable**: algo que vas a usar una vez y borrar.

En estos casos, el riesgo es bajo: si algo falla, no pasa nada grave.

## Cuándo es peligroso

| Riesgo | Qué puede pasar |
| --- | --- |
| **Seguridad** | Claves de API en el frontend, consultas SQL vulnerables, cualquiera puede leer los datos de otros usuarios. "Funciona" no significa "es seguro" |
| **Datos de otras personas** | Si guardas nombres, correos o pagos, un fallo afecta a gente real (y puede tener consecuencias legales) |
| **Mantenimiento** | Nadie entiende el código. Cada cambio rompe otra cosa y la IA da vueltas en círculos arreglando un error y creando otro |
| **Errores silenciosos** | Cálculos que están mal en casos raros y nadie lo nota durante meses |
| **Costes** | Peticiones infinitas a una API de pago, bases de datos sin límites, facturas inesperadas de la nube |
| **Tu aprendizaje** | Si estás aprendiendo, terminas proyectos sin haber aprendido nada |

La regla práctica: **cuanto más importa que funcione bien, menos vibe coding**.

## Qué aporta la ingeniería de software

La ingeniería de software no es "escribir el código a mano". Es el conjunto de prácticas que hacen que el software **funcione bien, sea seguro y se pueda cambiar** con el tiempo:

- **Entender** el código que entra en el proyecto.
- **Tests** que comprueban que sigue funcionando después de cada cambio.
- **Revisión de código** por otra persona.
- **Control de versiones**: ramas, commits pequeños, poder volver atrás.
- **Seguridad** pensada desde el principio: validar en el servidor, secretos fuera del código, permisos.
- **Diseño**: separar responsabilidades para que cambiar una cosa no rompa diez.

Nada de esto es incompatible con la IA. De hecho, **la mejor forma de usar la IA para programar es con estas prácticas**.

## El punto medio: programar con IA, con criterio

Así trabajan muchos equipos hoy:

1. **Tú defines** qué hay que hacer, con requisitos claros (un buen prompt es un buen requisito).
2. **La IA propone** un plan y genera el código.
3. **Tú revisas** el plan y el código: lo entiendes, lo cuestionas, pides cambios.
4. **Los tests** comprueban que funciona (y la IA puede ayudarte a escribirlos).
5. **Git** te permite ver qué cambió y deshacerlo.
6. **Otra persona revisa** antes de llegar a producción.

La IA acelera los pasos 2 y 4. Tú sigues siendo responsable de que el resultado sea correcto.

## De prototipo a producto

¿Hiciste un prototipo con vibe coding y ahora quieres que lo use más gente? Antes de publicarlo:

- [ ] **Lee y entiende el código**, al menos las partes críticas (autenticación, pagos, datos de usuarios).
- [ ] **Busca secretos** en el código (claves de API, contraseñas) y muévelos a variables de entorno.
- [ ] **Comprueba la seguridad**: ¿un usuario puede ver los datos de otro cambiando un id en la URL? ¿Se valida todo en el servidor?
- [ ] **Añade tests** para lo importante.
- [ ] **Pon límites**: a las peticiones a APIs de pago, al tamaño de las subidas, al uso de la base de datos.
- [ ] **Ordena el código** si es un caos, antes de seguir añadiendo funcionalidades.
- [ ] **Pide a alguien con experiencia** que lo revise.

A veces, lo más rápido es **reescribir** el prototipo con buenas prácticas, usando lo aprendido. No pasa nada: el prototipo ya cumplió su función.

## Si estás aprendiendo

El vibe coding puede darte la sensación de que sabes programar sin saber. Úsalo para **explorar** qué es posible y motivarte, pero aprende los fundamentos escribiendo código tú. Una buena práctica: después de que la IA haga algo, **pídele que te lo explique** y luego intenta rehacerlo tú solo.

## Errores comunes

- **Publicar un prototipo de vibe coding** con datos de usuarios reales sin revisarlo.
- **Dejar claves de API** en el código del frontend.
- **Pedir arreglos en bucle** durante horas sin entender el problema de fondo. Si la IA da vueltas, para, lee el código y entiende qué pasa.
- **Despreciar el vibe coding** por completo: para prototipos y herramientas personales es buenísimo.

## Para profundizar

- En esta serie: **Prompt engineering para developers**, **Cómo usar GitHub Copilot sin dejar de aprender** y **¿La IA reemplazará a los developers?**.
- En este blog: **Seguridad en el frontend** y **¿Por qué escribir tests?**.

En resumen: el **vibe coding** (describir y aceptar sin revisar) es genial para **prototipos, herramientas personales y experimentos**, y peligroso para todo lo que maneje **datos reales, dinero o usuarios**. La **ingeniería de software** no está reñida con la IA: es lo que te permite usarla para construir algo que **funcione, sea seguro y se pueda mantener**.
