// Nieve que cae por encima de la página (sin capturar clics), en modo navidad.
// Como en StarField, los copos salen de un PRNG con semilla fija.

const FLAKES = 28

const flakes = (() => {
  let s = 2512
  const random = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  return Array.from({ length: FLAKES }, () => {
    const size = 3 + random() * 5
    const duration = 9 + random() * 12
    return {
      left: `${(random() * 100).toFixed(2)}%`,
      width: `${size.toFixed(1)}px`,
      height: `${size.toFixed(1)}px`,
      opacity: (0.5 + random() * 0.5).toFixed(2),
      filter: size > 6.5 ? 'blur(1px)' : undefined,
      animationDuration: `${duration.toFixed(1)}s`,
      // Retraso negativo: al cargar la página ya hay copos a media caída
      animationDelay: `-${(random() * duration).toFixed(1)}s`,
      '--drift': `${Math.round(-60 + random() * 120)}px`
    }
  })
})()

const Snow = () => (
  <div aria-hidden="true" className='snow pointer-events-none fixed inset-0 z-30 overflow-hidden'>
    {flakes.map((style, i) => <span key={i} className='snowflake' style={style} />)}
  </div>
)

export default Snow
