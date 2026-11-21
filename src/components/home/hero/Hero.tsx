import { lazy, Suspense, useEffect, useState } from 'react'
import Button from '../../ui/Button'
import Container from '../../ui/Container'
import { isSceneReady, onSceneReady } from '../../../utils/sceneReady'
import Glow from './Glow'
import NotesReveal from './NotesReveal'
import Smoke from './Smoke'

// The 3D code is only downloaded when it is needed.
const BottleStage = lazy(() => import('./scene/BottleStage'))

function Hero() {
  const [opened, setOpened] = useState(false)

  // false until the 3D bottle is on screen. Then the glow, the smoke and the
  // bottle fade in together, instead of the glow showing alone.
  const [ready, setReady] = useState(isSceneReady)

  useEffect(() => {
    if (ready) return

    const stopListening = onSceneReady(() => setReady(true))
    // If the 3D never gets ready (for example, no WebGL), show the rest anyway.
    const giveUp = window.setTimeout(() => setReady(true), 10000)

    return () => {
      stopListening()
      window.clearTimeout(giveUp)
    }
  }, [ready])

  const toggleOpened = () => setOpened((current) => !current)

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-noir pb-24 pt-28 text-cream">
      {/* A soft warm light across the right side of the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(224,160,74,0.22),transparent_60%)]"
      />

      <Container className="relative grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.5em] text-gold">
            LADY K PERFUME SHOP
          </p>
          <h1 className="mt-6 max-w-xl text-5xl leading-tight md:text-7xl">
            The art of fragrance
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-cream/70">
            Rare ingredients, quiet confidence. Discover scents made to be
            remembered.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button variant="gold" to="/shop">
              Shop the collection
            </Button>
            <Button variant="outline-light" to="/about">
              Our story
            </Button>
          </div>
        </div>

        {/* The stage: glow behind, 3D bottle in the middle, smoke in front */}
        <div className="relative lg:h-[34rem]">
          <div className="relative h-96 w-full lg:absolute lg:inset-0 lg:h-full">
            <Glow open={opened} ready={ready} />

            <div
              className={`relative z-10 h-full w-full transition-opacity duration-1000 ${
                ready ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Suspense fallback={null}>
                <BottleStage open={opened} onToggle={toggleOpened} />
              </Suspense>
            </div>

            {/* Smoke starts at the bottle's neck, so we push its area down a little */}
            <div
              className={`absolute inset-x-0 bottom-0 top-[26%] transition-opacity duration-1000 ${
                ready ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Smoke open={opened} />
            </div>
          </div>

          <NotesReveal visible={opened} />

          {/* The accessible way to open the bottle: works with keyboard and screen readers */}
          <div className="mt-8 text-center lg:absolute lg:bottom-0 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2">
            <Button
              variant="outline-light"
              onClick={toggleOpened}
              aria-pressed={opened}
            >
              {opened ? 'Close the bottle' : 'Open the bottle'}
            </Button>
          </div>
        </div>
      </Container>

      <div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-[0.6rem] uppercase tracking-[0.4em] text-cream/50"
      >
        Scroll
        <span className="h-10 w-px bg-gold/50" />
      </div>
    </section>
  )
}

export default Hero