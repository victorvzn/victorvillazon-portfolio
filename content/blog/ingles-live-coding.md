---
title: 'Live coding en inglés: frases para pensar en voz alta (sin quedarte en blanco)'
description: 'En una prueba de código en vivo en inglés, lo difícil no es el código: es explicarlo mientras programas. Una conversación completa de ejemplo y las frases que necesitas para cada momento.'
date: 2026-12-29
series: carrera
tags: [Carrera, Entrevistas, Inglés, Pruebas técnicas]
draft: false
---

En un *live coding* resuelves un ejercicio compartiendo pantalla mientras el entrevistador te observa. En español ya impone. En inglés, muchas personas que saben programar perfectamente se quedan calladas porque **no les salen las palabras** mientras piensan en el código.

La solución no es un inglés perfecto: es tener **frases preparadas** para cada momento del ejercicio. Así tu cabeza se ocupa del código y las palabras salen en automático.

> Si todavía no conoces el método de 5 pasos para resolver ejercicios en vivo (entender, preguntar, ejemplos, plan, programar), léelo primero en **Cómo preparar una prueba técnica y una entrevista de frontend junior**. Aquí lo practicamos en inglés.

## Una conversación completa

El ejercicio: escribir una función que diga si una palabra es un palíndromo.

> **Interviewer:** Okay, here's the problem. Write a function that checks if a word is a palindrome.
>
> **You:** Okay, let me make sure I understand. A palindrome is a word that reads the same forwards and backwards, like "level" or "racecar". So the function receives a string and returns true or false. Is that right?
>
> **Interviewer:** Exactly.
>
> **You:** Great. A few questions before I start. Should it be case-insensitive? For example, should "Level" with a capital L count as a palindrome?
>
> **Interviewer:** Yes, ignore the case.
>
> **You:** And what about spaces or punctuation? Like "A man, a plan, a canal: Panama"?
>
> **Interviewer:** Good question. Let's keep it simple: only single words for now.
>
> **You:** Perfect. And if I get an empty string, I'll return true, since it reads the same both ways. Does that work for you?
>
> **Interviewer:** Sounds good.
>
> **You:** So, my plan is: first, convert the word to lowercase. Then, reverse it, and compare it with the original. To reverse it, I'll split the string into an array of characters, reverse the array and join it back.
>
> **Interviewer:** Go ahead.
>
> **You:** *(escribiendo)* I'm creating a function called `isPalindrome` that takes a `word`... Now I'm normalizing it with `toLowerCase`... and here I'm reversing it. Finally, I return the comparison.
>
> Let me test it with a few examples. "level" should return true... yes. "hello" should return false... correct. And "Level" with a capital letter... true. Nice.
>
> **Interviewer:** Great. Can you think of another way to do it?
>
> **You:** Yes. This solution creates a new array, so it uses extra memory. Another option is to use two pointers: one at the beginning and one at the end, and move them towards the middle, comparing the characters. If two characters are different, I return false right away. That way I don't need to create a copy of the word.
>
> **Interviewer:** Would you like to implement it?
>
> **You:** Sure, let me give it a try.

Este es el código que se escribió durante la conversación:

```js playground=palindromo
function isPalindrome(word) {
  const normalized = word.toLowerCase()
  const reversed = normalized.split('').reverse().join('')
  return normalized === reversed
}

// Versión con dos punteros
function isPalindromeTwoPointers(word) {
  const normalized = word.toLowerCase()
  let left = 0
  let right = normalized.length - 1

  while (left < right) {
    if (normalized[left] !== normalized[right]) return false
    left++
    right--
  }
  return true
}

console.log(isPalindrome('level'), isPalindrome('hello'), isPalindrome('Level'))
console.log(isPalindromeTwoPointers('racecar'), isPalindromeTwoPointers('react'))
```

Fíjate en algo: el candidato **nunca se queda en silencio**, pero tampoco habla sin parar. Cuenta **qué va a hacer y por qué**, lo hace y lo comprueba.

## Las frases para cada momento

### 1. Entender el problema

| Inglés | Cuándo usarla |
| --- | --- |
| *"Let me make sure I understand..."* | Antes de repetir el problema con tus palabras |
| *"So the input is... and the output should be..."* | Para confirmar entrada y salida |
| *"Could you repeat the last part, please?"* | Si no entendiste algo (es totalmente normal pedirlo) |
| *"Could you give me an example?"* | Si el enunciado es abstracto |

### 2. Hacer preguntas

| Inglés | Español |
| --- | --- |
| *"Can I assume that...?"* | ¿Puedo suponer que...? |
| *"What should happen if the input is empty?"* | ¿Qué debería pasar si la entrada está vacía? |
| *"Should I worry about performance, or is a simple solution okay first?"* | ¿Me preocupo por el rendimiento o vale una solución simple primero? |
| *"Can the array contain duplicates / negative numbers?"* | ¿Puede tener duplicados / negativos? |
| *"Am I allowed to use built-in methods like sort?"* | ¿Puedo usar métodos ya incluidos como sort? |

### 3. Explicar tu plan

- *"My first idea is to..."*
- *"I'm thinking of using a map / an object to count..."*
- *"I'll start with a brute-force solution, and then I'll try to optimize it."*
- *"This would be O(n) because I only go through the array once."* (se lee *"O of n"*)

### 4. Mientras programas

- *"Now I'm creating a variable to store..."*
- *"Here I'm looping through the array..."*
- *"This condition checks if..."*
- *"I'll call this function `countLetters` so it's clear what it does."*

### 5. Cuando te atascas

Esta es la más importante. Quedarte callado es peor que decir que estás atascado:

- *"I'm a bit stuck here. Let me think out loud."*
- *"I'm not sure about the syntax for this. Can I look it up quickly?"*
- *"I know what I want to do, but I'm not sure how to do it efficiently."*
- *"Would you mind giving me a hint?"*

### 6. Probar y depurar

- *"Let me test it with a simple example."*
- *"Let me try an edge case: an empty string."* (*edge case* = caso límite)
- *"It's not working as expected. Let me add a console.log to see what's happening."*
- *"Oh, I see the problem: I forgot to..."*

### 7. Terminar

- *"I think this works. If I had more time, I would..."*
- *"One thing I would improve is..."*
- *"The time complexity is... and the space complexity is..."*

## Cómo leer código en voz alta

| Código | Se dice |
| --- | --- |
| `===` | *"triple equals"* o *"strictly equal to"* |
| `!==` | *"not equal to"* |
| `arr[i]` | *"arr at index i"* |
| `() => {}` | *"an arrow function"* |
| `{ }` | *"curly braces"* |
| `[ ]` | *"square brackets"* |
| `( )` | *"parentheses"* |
| `i++` | *"i plus plus"* / *"increment i"* |
| `&&` / `\|\|` | *"and"* / *"or"* |
| `O(n)` | *"O of n"* / *"linear time"* |

## Cómo practicar

1. Elige un ejercicio fácil de la serie **Ejercicios** de este blog.
2. Pon un cronómetro de 20 minutos y **grábate** la pantalla con audio.
3. Resuélvelo **hablando en inglés todo el tiempo**, aunque estés solo.
4. Escúchate y apunta las frases que te faltaron. Añádelas a tu lista.

La primera vez te vas a sentir rarísimo. A la quinta, te saldrá solo.

## Errores comunes

- **Programar en silencio** y explicar todo al final. El entrevistador quiere ver cómo piensas, no solo el resultado.
- **Pedir perdón por tu inglés** a cada rato. Una vez, si quieres, y sigue.
- **Fingir que entendiste** una pregunta. Pide que la repitan: *"Sorry, could you say that again?"*
- **Lanzarte a escribir código** sin confirmar el problema ni los casos límite.
- **Narrar cada tecla** ("now I type c-o-n-s-t"). Explica la intención, no la sintaxis.

## Para profundizar

- Practica con los ejercicios de **Pruebas técnicas de JavaScript** de este blog: hay palíndromo, anagramas, FizzBuzz y más.
- Siguiente post de la serie: **qué preguntarle al entrevistador y cómo hablar de salario en inglés**.

En resumen: en un live coding en inglés **piensa en voz alta** con frases preparadas para cada momento: **entender, preguntar, planear, programar, probar y cerrar**. Y cuando te atasques, **dilo**: *"I'm a bit stuck, let me think out loud"* vale mucho más que un silencio.
