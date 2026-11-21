import { useRef } from 'react'
import type { PointerEvent } from 'react'
import Smoke from './Smoke'

type BottleImageProps = {
  open: boolean
  onToggle: () => void
}

// The bottle picture you saved (a PNG with a transparent background).
const BOTTLE_SRC = '/hero/bottle.png'

// Where the cap ENDS, as a percentage of the picture's height.
// 0 = the very top of the picture, 100 = the very bottom.
// Start with 22, then adjust using DEBUG below.
const CAP_SPLIT = 22

// Set to true to see a RED LINE at the cut, and a red backdrop that shows
// whether the picture is really transparent. Set back to false when done.
const DEBUG = true

const imageClass =
  'select-none object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]'

function BottleImage({ open, onToggle }: BottleImageProps) {
  const tilt = useRef<HTMLDivElement>(null)

  // People who ask their device for less motion get no tilt.
  const reduceMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // Tilt the bottle toward the mouse (or finger).
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!tilt.current || reduceMotion.current) return

    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5 // -0.5 to 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    tilt.current.style.transform = `perspective(900px) rotateY(${x * 28}deg) rotateX(${-y * 14}deg)`
  }

  const handlePointerLeave = () => {
    if (tilt.current) tilt.current.style.transform = ''
  }

  return (
    <div
      className="relative mx-auto flex h-full w-full max-w-md items-center justify-center"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Glow: visible when closed, blooms when open */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,160,74,0.75),transparent_65%)] transition-all duration-1000 ease-out ${
          open ? 'scale-150 opacity-100' : 'scale-100 opacity-70'
        }`}
      />

      <Smoke open={open} />

      {/* Clicking the bottle is a mouse and touch shortcut. Keyboard and
          screen reader users use the real button under the stage in Hero. */}
      <div
        onClick={onToggle}
        className={`relative z-10 h-full max-h-[26rem] cursor-pointer transition-transform duration-1000 ease-out ${
          open ? '-translate-y-3 scale-105' : 'hover:scale-[1.02]'
        }`}
      >
        {/* This layer tilts toward the mouse */}
        <div
          ref={tilt}
          className="h-full transition-transform duration-300 ease-out"
        >
          {/* This layer floats up and down */}
          <div className="bottle-float relative h-full">
            {DEBUG && (
              <>
                <div className="absolute inset-0 -z-10 bg-red-500/40" />
                <div
                  className="absolute inset-x-0 z-30 h-px bg-red-500"
                  style={{ top: `${CAP_SPLIT}%` }}
                />
              </>
            )}

            {/* The BODY: the whole picture with the cap area hidden */}
            <img
              src={BOTTLE_SRC}
              alt="Perfume bottle"
              decoding="async"
              draggable={false}
              className={`h-full w-auto ${imageClass}`}
              style={{ clipPath: `inset(${CAP_SPLIT}% 0 0 0)` }}
            />

            {/* The CAP: the same picture with only the cap area showing.
                When open, this piece lifts and tilts. */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 transition-transform duration-1000 ease-out ${
                open ? '-translate-y-10 rotate-[10deg]' : ''
              }`}
              style={{ transformOrigin: `50% ${CAP_SPLIT}%` }}
            >
              <img
                src={BOTTLE_SRC}
                alt=""
                decoding="async"
                draggable={false}
                className={`h-full w-full ${imageClass}`}
                style={{ clipPath: `inset(0 0 ${100 - CAP_SPLIT}% 0)` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BottleImage