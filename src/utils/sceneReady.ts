// A tiny "the 3D bottle is on screen" signal that other parts of the site can
// listen to: the loading screen, and the hero (to fade things in).
let ready = false
const listeners = new Set<() => void>()

export function isSceneReady(): boolean {
  return ready
}

// Called by the 3D scene once it has drawn a few frames.
export function markSceneReady(): void {
  if (ready) return

  ready = true
  listeners.forEach((listener) => listener())
  listeners.clear()
}

// Run something when the scene is ready (immediately if it already is).
// Returns a function that stops listening.
export function onSceneReady(listener: () => void): () => void {
  if (ready) {
    listener()
    return () => {}
  }

  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}