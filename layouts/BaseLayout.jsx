import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import StarField from '../components/StarField'
import Snow from '../components/Snow'
import NavidadSwitcher from '../components/NavidadSwitcher'
import { NavidadProvider, useNavidad } from '../lib/navidad'

// data-navidad cambia las variables de color (--accent, nebulosas...) de todo lo que hay dentro
const Themed = ({ children }) => {
  const { id } = useNavidad()

  return (
    <div data-navidad={id ?? 'off'}>
      <StarField />
      <div className='relative z-10 min-h-screen text-zinc-50'>
        <Navbar />
        {children}
        <Footer />
      </div>
      <Snow />
      <NavidadSwitcher />
    </div>
  )
}

export default function Layout({ children }) {
  return (
    <NavidadProvider>
      <Themed>{children}</Themed>
    </NavidadProvider>
  )
}
