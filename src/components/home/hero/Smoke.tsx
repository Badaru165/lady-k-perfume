import type { CSSProperties } from 'react'

type SmokeProps = {
  open: boolean
}

// Each puff starts at the bottle's neck. Different sizes, delays, speeds and
// sideways drift keep the smoke from looking like a repeating pattern.
const puffs = [
  { left: '44%', size: 9, delay: 0, duration: 7, drift: '-3rem' },
  { left: '50%', size: 11, delay: 0.6, duration: 8, drift: '1rem' },
  { left: '56%', size: 8, delay: 1.2, duration: 6.5, drift: '3.5rem' },
  { left: '47%', size: 10, delay: 1.8, duration: 9, drift: '-1.5rem' },
  { left: '53%', size: 12, delay: 2.4, duration: 8.5, drift: '2rem' },
  { left: '50%', size: 9, delay: 3, duration: 7.5, drift: '-2.5rem' },
  { left: '45%', size: 10, delay: 3.6, duration: 8, drift: '2.5rem' },
  { left: '55%', size: 11, delay: 4.2, duration: 9, drift: '-2rem' },
  { left: '48%', size: 8, delay: 4.8, duration: 7, drift: '3rem' },
  { left: '52%', size: 10, delay: 5.4, duration: 8.5, drift: '-3.5rem' },
  { left: '46%', size: 12, delay: 6, duration: 9, drift: '1.5rem' },
  { left: '54%', size: 9, delay: 6.6, duration: 7.5, drift: '-1rem' },
]

function Smoke({ open }: SmokeProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20"
    >
      {/* Low mist around the bottle: always strong, stronger when open */}
      <div
        className={`absolute inset-x-0 bottom-[10%] h-32 transition-opacity duration-1000 ${
          open ? 'opacity-100' : 'opacity-90'
        }`}
      >
        <span className="smoke-mist absolute left-[0%] h-28 w-3/5 rounded-full bg-cream/60 blur-2xl" />
        <span
          className="smoke-mist absolute right-0 top-4 h-24 w-3/5 rounded-full bg-gold/50 blur-2xl"
          style={{ animationDelay: '-5s' }}
        />
        <span
          className="smoke-mist absolute left-1/4 top-8 h-20 w-1/2 rounded-full bg-cream/50 blur-2xl"
          style={{ animationDelay: '-9s' }}
        />
      </div>

      {/* The plume from the neck: clear when closed, full when open */}
      <div
        className={`absolute inset-x-0 top-[10%] h-0 transition-opacity duration-1000 ${
          open ? 'opacity-100' : 'opacity-80'
        }`}
      >
        {puffs.map((puff, index) => {
          const style = {
            left: puff.left,
            top: 0,
            width: `${puff.size}rem`,
            height: `${puff.size}rem`,
            animationDelay: `${puff.delay}s`,
            animationDuration: `${puff.duration}s`,
            '--drift': puff.drift,
          } as CSSProperties

          return (
            <span
              key={index}
              className="smoke-puff absolute rounded-full"
              style={style}
            />
          )
        })}
      </div>
    </div>
  )
}

export default Smoke