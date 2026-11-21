import { useEffect } from 'react'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'

function NotFound() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <section className="flex min-h-screen items-center bg-cream pb-24 pt-32">
      <Container className="text-center">
        <p
          aria-hidden="true"
          className="font-display text-8xl tracking-[0.2em] text-ink/20 md:text-9xl"
        >
          404
        </p>
        <h1 className="mt-6 text-4xl md:text-5xl">Page not found</h1>
        <p className="mx-auto mt-6 max-w-md leading-relaxed text-ink/80">
          The page you were looking for doesn't exist, or it has moved.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button variant="dark" to="/">
            Back to home
          </Button>
          <Button variant="outline-dark" to="/shop">
            Browse the shop
          </Button>
        </div>
      </Container>
    </section>
  )
}

export default NotFound