// Nieve que cae por encima de la página (sin capturar clics).
// Como en StarField, los copos salen de un PRNG con semilla fija para que
// el HTML del servidor y el del cliente coincidan.
import { useNavidad } from '../lib/navidad'

const MAX_FLAKES = 80

const flakes = (() => {
  let s = 2512
  const random = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  return Array.from({ length: MAX_FLAKES }, () => {
    const size = 3 + random() * 5
    const duration = 9 + random() * 12
    return {
      left: `${(random() * 100).toFixed(2)}%`,
      size: `${size.toFixed(1)}px`,
      opacity: (0.5 + random() * 0.5).toFixed(2),
      // Retraso negativo: al cargar la página ya hay copos a media caída
      delay: `-${(random() * duration).toFixed(1)}s`,
      duration: `${duration.toFixed(1)}s`,
      drift: `${Math.round(-60 + random() * 120)}px`,
      blur: size > 6.5 ? '1px' : '0px'
    }
  })
})()

const Snow = () => {
  const { variant } = useNavidad()
  if (!variant) return null

  return (
    <div aria-hidden="true" className='snow pointer-events-none fixed inset-0 z-30 overflow-hidden'>
      {flakes.slice(0, variant.snow).map((flake, i) => (
        <span
          key={i}
          className='snowflake'
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            filter: `blur(${flake.blur})`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            '--drift': flake.drift
          }}
        />
      ))}
    </div>
  )
}

export default Snow
