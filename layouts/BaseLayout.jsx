import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import StarField from '../components/StarField'
import Snow from '../components/Snow'
import { useNavidad } from '../lib/navidad'

export default function Layout({ children }) {
  const navidad = useNavidad()

  // data-navidad cambia --accent-2 y las nebulosas (ver styles/globals.css)
  return (
    <div data-navidad={navidad || undefined}>
      <StarField />
      <div className='relative z-10 min-h-screen text-zinc-50'>
        <Navbar />
        {children}
        <Footer />
      </div>
      {navidad && <Snow />}
    </div>
  )
}
