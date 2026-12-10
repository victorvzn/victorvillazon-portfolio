import SantaHat from './SantaHat'
import { useNavidad } from '../lib/navidad'

const Logo = () => {
  const navidad = useNavidad()

  return (
    <span className="relative inline-block font-mono text-lg font-medium text-zinc-50">
      {navidad && (
        <SantaHat className='pointer-events-none absolute -left-[9px] -top-[13px] w-[24px] -rotate-[18deg]' />
      )}
      {'{vv}'}<span className="text-accent-2">.</span>
    </span>
  )
}

export default Logo
