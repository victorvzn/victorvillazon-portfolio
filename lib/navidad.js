// Modo navidad: del 1 de diciembre al 6 de enero (Reyes), cada año.
// Se calcula en el navegador porque las páginas son estáticas: la fecha del build no sirve.

import { useEffect, useState } from 'react'

// getMonth() cuenta desde 0: 11 = diciembre, 0 = enero
export const isNavidad = (date = new Date()) =>
  date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 6)

export const useNavidad = () => {
  const [active, setActive] = useState(false)
  useEffect(() => setActive(isNavidad()), [])
  return active
}
