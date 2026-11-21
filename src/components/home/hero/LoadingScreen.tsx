import { useEffect, useState } from 'react'
import { isSceneReady, onSceneReady } from '../../../utils/sceneReady'

const MIN_TIME = 1800 // always show it at least this long (milliseconds)
const MAX_WAIT = 10000 // never wait longer than this for the 3D
const FADE_DURATION = 700 // keep in sync with the duration-700 class below

// Lives outside the component, so it survives navigating away and back,
// but resets on a full page refresh. That way visitors only see the
// loading screen once per visit.
let alreadyShown = false

function LoadingScreen() {
  const [gone, setGone] = useState(alreadyShown)
  const [minTimeDone, setMinTimeDone] = useState(false)
  const [sceneReady, setSceneReady] = useState(isSceneReady)

  // Start the clocks, and listen for the 3D bottle being ready.
  useEffect(() => {
    if (gone) return

    const minTimer = window.setTimeout(() => setMinTimeDone(true), MIN_TIME)
    // If the 3D never gets ready (for example, no WebGL), don't wait forever.
    const maxTimer = window.setTimeout(() => setSceneReady(true), MAX_WAIT)
    // Only listen if the scene isn't ready yet.
    const stopListening = isSceneReady()
      ? () => {}
      : onSceneReady(() => setSceneReady(true))

    return () => {
      window.clearTimeout(minTimer)
      window.clearTimeout(maxTimer)
      stopListening()
    }
  }, [gone])

  // Calculated, not stored: fade once the minimum time has passed AND the 3D is ready.
  const fading = minTimeDone && sceneReady

  // Once fading has started, remove the screen completely after the fade ends.
  useEffect(() => {
    if (gone || !fading) return

    const removeTimer = window.setTimeout(() => {
      alreadyShown = true
      setGone(true)
    }, FADE_DURATION)

    return () => window.clearTimeout(removeTimer)
  }, [gone, fading])

  if (gone) return null

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-noir text-cream transition-opacity duration-700 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <p className="font-display text-4xl tracking-[0.4em] md:text-5xl">LADY K</p>
      <p className="mt-2 text-[0.65rem] uppercase tracking-[0.6em] text-gold">
        Perfume Shop
      </p>
      <div className="mt-10 h-px w-24 animate-pulse bg-gold/60" />
    </div>
  )
}

export default LoadingScreen