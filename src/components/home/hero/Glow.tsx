type GlowProps = {
  open: boolean
  ready: boolean // false until the 3D bottle has appeared
}

// A soft amber light behind the bottle. Gentle when closed, a little
// stronger when the bottle opens. It stays invisible until the bottle is ready.
function Glow({ open, ready }: GlowProps) {
  const state = !ready
    ? 'scale-90 opacity-0'
    : open
      ? 'scale-125 opacity-90'
      : 'scale-100 opacity-60'

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,190,100,0.55)_0%,rgba(224,160,74,0.3)_30%,transparent_68%)] transition-all duration-1000 ease-out ${state}`}
    />
  )
}

export default Glow