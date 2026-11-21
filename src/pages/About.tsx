import { useEffect } from 'react'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import SectionTitle from '../components/ui/SectionTitle'
import { aboutImage } from '../data/siteImages'

// PLACEHOLDER COPY: replace all the words on this page with your sister's own.
const values = [
  {
    title: 'Craft',
    text: 'Every fragrance is chosen for the quality of its ingredients and the care behind its composition.',
  },
  {
    title: 'Character',
    text: 'A good perfume has a personality. We look for scents with a clear identity that people remember.',
  },
  {
    title: 'Care',
    text: 'From the first message to the moment your order arrives, we want the whole experience to feel considered.',
  },
]

function About() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <section className="bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="order-2 lg:order-1">
            <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
              Our story
            </p>
            <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
              The house of LADY K
            </h1>
            <p className="mt-8 max-w-lg leading-relaxed text-ink/80">
              LADY K PERFUME SHOP began with a simple belief: fragrance is the
              most personal luxury. It is the last thing you put on and the
              first thing people remember.
            </p>
            <p className="mt-6 max-w-lg leading-relaxed text-ink/80">
              Today we bring together scents chosen for their character, their
              craftsmanship and the way they linger in a memory, so you can
              find one that feels like you.
            </p>
          </div>

          <div className="order-1 lg:order-2">
            {aboutImage ? (
              <img
                src={aboutImage}
                alt="LADY K Perfume Shop"
                className="aspect-[4/5] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/5] items-center justify-center bg-champagne text-xs uppercase tracking-[0.3em] text-ink/50">
                Brand image
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <SectionTitle
            eyebrow="What we stand for"
            title="Three promises"
            align="center"
          />

          <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
            {values.map((value) => (
              <div key={value.title} className="border-t border-ink/20 pt-6">
                <h3 className="font-display text-2xl">{value.title}</h3>
                <p className="mt-4 leading-relaxed text-ink/80">{value.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-chocolate py-24 text-cream lg:py-32">
        <Container className="text-center">
          <SectionTitle
            onDark
            align="center"
            eyebrow="Find yours"
            title="Discover your signature scent"
          />
          <p className="mx-auto mt-8 max-w-xl leading-relaxed text-cream/70">
            Browse the collection, from everyday sprays to our most exclusive
            blends.
          </p>
          <Button variant="gold" to="/shop" className="mt-10">
            Shop the collection
          </Button>
        </Container>
      </section>
    </>
  )
}

export default About