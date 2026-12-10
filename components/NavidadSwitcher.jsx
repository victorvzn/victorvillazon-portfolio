// Selector temporal para comparar las propuestas navideñas. Se quita con SHOW_NAVIDAD_SWITCHER.
import { NAVIDAD_VARIANTS, SHOW_NAVIDAD_SWITCHER, useNavidad } from '../lib/navidad'

const OPTIONS = [
  ...Object.entries(NAVIDAD_VARIANTS).map(([value, { name }]) => ({ value, label: `${value} · ${name}` })),
  { value: 'off', label: 'Sin tema' }
]

const NavidadSwitcher = () => {
  const { id, setId } = useNavidad()
  if (!SHOW_NAVIDAD_SWITCHER) return null

  const current = id ?? 'off'

  return (
    <div role="group" aria-label="Tema navideño" className='fixed bottom-4 left-4 z-40 flex flex-wrap gap-0.5 rounded-lg border border-line bg-raised/90 p-0.5 backdrop-blur'>
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={current === value}
          onClick={() => setId(value)}
          className={`min-h-[30px] rounded-md px-2.5 font-mono text-xs font-medium transition-colors ${current === value ? 'bg-zinc-50 text-ink' : 'text-zinc-400 hover:text-zinc-50'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}

export default NavidadSwitcher
