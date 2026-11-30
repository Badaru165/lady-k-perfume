import { lazy, Suspense, useEffect, useState } from 'react'
import Button from '../../ui/Button'
import Container from '../../ui/Container'
import { isSceneReady, onSceneReady } from '../../../utils/sceneReady'
import NotesReveal from './NotesReveal'

// The 3D code is only downloaded when it is needed.
const BottleStage = lazy(() => import('./scene/BottleStage'))

function Hero() {
  const [opened, setOpened] = useState(false)

  const [ready, setReady] = useState(isSceneReady)

  useEffect(() => {
    if (ready) return

    const stopListening = onSceneReady(() => setReady(true))
    const giveUp = window.setTimeout(() => setReady(true), 10000)

    return () => {
      stopListening()
      window.clearTimeout(giveUp)
    }
  }, [ready])

  const toggleOpened = () => setOpened((current) => !current)

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-noir pb-24 pt-28 text-cream">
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

        <div className="relative lg:h-[34rem]">
          <div className="relative h-96 w-full lg:absolute lg:inset-0 lg:h-full">
            <div
              className={`relative z-10 h-full w-full transition-opacity duration-1000 ${
                ready ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Suspense fallback={null}>
                <BottleStage open={opened} onToggle={toggleOpened} />
              </Suspense>
            </div>
          </div>

          <NotesReveal visible={opened} />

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