// Gorro navideño que se apoya sobre la llave "{" del logo.
// "santa": rojo con borde blanco. "elf": verde con borde rojo y pompón dorado.

const STYLES = {
  santa: { body: '#dc2626', shade: '#991b1b', trim: '#f8fafc', pompom: '#f8fafc' },
  elf: { body: '#16a34a', shade: '#166534', trim: '#dc2626', pompom: '#fbbf24' }
}

const SantaHat = ({ type = 'santa', className = '' }) => {
  const c = STYLES[type] ?? STYLES.santa

  return (
    <svg aria-hidden="true" viewBox="0 0 34 30" className={className}>
      {/* Cuerpo del gorro, con la punta caída hacia la derecha */}
      <path d="M5 22 C7 10 15 3 25 4 C29 4.5 31 8 30.5 12 C28 10 26 10 25 12 C25.5 15 26.5 19 28 22 Z" fill={c.body} />
      <path d="M17 6 C22 4 27 4.5 30.5 12 C28 10 26 10 25 12 C23 9 20 7 17 6 Z" fill={c.shade} opacity="0.55" />
      {/* Pompón */}
      <circle cx="29.5" cy="13.5" r="3.4" fill={c.pompom} />
      {/* Borde */}
      <rect x="2" y="20" width="29" height="7.5" rx="3.75" fill={c.trim} />
    </svg>
  )
}

export default SantaHat
