// Modo navidad: activo todo diciembre, se apaga solo el 1 de enero (cada año).
// Se calcula en el navegador porque las páginas son estáticas: la fecha del build no sirve.

import { useEffect, useState } from 'react'

export const isNavidad = (date = new Date()) => date.getMonth() === 11

export const useNavidad = () => {
  const [active, setActive] = useState(false)
  useEffect(() => setActive(isNavidad()), [])
  return active
}
