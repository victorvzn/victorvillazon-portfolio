import { useEffect, useState } from 'react'

// Días que un post publicado conserva la etiqueta "Nuevo"
export const NEW_DAYS = 7

const DAY_MS = 24 * 60 * 60 * 1000

// Devuelve una función (date 'YYYY-MM-DD') => boolean.
// Se calcula en el cliente con la fecha real: las páginas son estáticas y, si se calculara
// en el build, la etiqueta quedaría fija hasta el siguiente deploy (y el HTML del servidor no
// coincidiría con el del cliente). Antes de montar devuelve siempre false.
export function useIsNew() {
  const [now, setNow] = useState(null)
  useEffect(() => setNow(Date.now()), [])

  return (date) => {
    if (!now || !date) return false
    const published = Date.parse(`${date}T00:00:00`)
    if (Number.isNaN(published)) return false
    const age = now - published
    return age >= 0 && age < NEW_DAYS * DAY_MS
  }
}
