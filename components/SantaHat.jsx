// Gorro de Papá Noel que se apoya sobre la llave "{" del logo (modo navidad).

const SantaHat = ({ className = '' }) => (
  <svg aria-hidden="true" viewBox="0 0 34 30" className={className}>
    {/* Cuerpo del gorro, con la punta caída hacia la derecha */}
    <path d="M5 22 C7 10 15 3 25 4 C29 4.5 31 8 30.5 12 C28 10 26 10 25 12 C25.5 15 26.5 19 28 22 Z" fill="#dc2626" />
    <path d="M17 6 C22 4 27 4.5 30.5 12 C28 10 26 10 25 12 C23 9 20 7 17 6 Z" fill="#991b1b" opacity="0.55" />
    {/* Pompón y borde */}
    <circle cx="29.5" cy="13.5" r="3.4" fill="#f8fafc" />
    <rect x="2" y="20" width="29" height="7.5" rx="3.75" fill="#f8fafc" />
  </svg>
)

export default SantaHat
