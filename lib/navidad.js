// Tema navideño: tres propuestas para elegir una.
// Los colores se aplican con variables CSS (ver [data-navidad] en styles/globals.css),
// el gorro y la nieve los pintan components/SantaHat.jsx y components/Snow.jsx.
//
// Para validar: ?navidad=1, ?navidad=2, ?navidad=3 u ?navidad=off en cualquier URL,
// o el selector flotante abajo a la izquierda (SHOW_NAVIDAD_SWITCHER).
// La elección se guarda en localStorage para que se mantenga al navegar.

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/router'

export const NAVIDAD_VARIANTS = {
  1: { name: 'Clásica', hat: 'santa', snow: 45 },
  2: { name: 'Bosque', hat: 'elf', snow: 80 },
  3: { name: 'Dorada', hat: 'santa', snow: 28 }
}

// Variante que se ve por defecto (también en el HTML del servidor). 'off' la desactiva.
export const NAVIDAD_DEFAULT = '1'

// Selector flotante solo para validar las propuestas: ponlo en false antes de publicar.
export const SHOW_NAVIDAD_SWITCHER = true

const STORAGE_KEY = 'navidad'
const isValid = (value) => value === 'off' || Object.hasOwn(NAVIDAD_VARIANTS, value)

const NavidadContext = createContext({ id: null, variant: null, setId: () => {} })

export const NavidadProvider = ({ children }) => {
  const { query, isReady } = useRouter()
  const [id, setIdState] = useState(NAVIDAD_DEFAULT)

  // La URL manda; si no trae ?navidad, se usa la última elegida
  useEffect(() => {
    if (!isReady) return
    const fromQuery = String(query.navidad ?? '')
    const fromStorage = window.localStorage.getItem(STORAGE_KEY) ?? ''
    if (isValid(fromQuery)) {
      setIdState(fromQuery)
      window.localStorage.setItem(STORAGE_KEY, fromQuery)
    } else if (isValid(fromStorage)) {
      setIdState(fromStorage)
    }
  }, [isReady, query.navidad])

  const setId = (next) => {
    setIdState(next)
    window.localStorage.setItem(STORAGE_KEY, next)
  }

  const variant = NAVIDAD_VARIANTS[id] ?? null
  return (
    <NavidadContext.Provider value={{ id: variant ? id : null, variant, setId }}>
      {children}
    </NavidadContext.Provider>
  )
}

export const useNavidad = () => useContext(NavidadContext)
