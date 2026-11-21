import Button from '../../ui/Button'
import Container from '../../ui/Container'
import SectionTitle from '../../ui/SectionTitle'

function PromoBanner() {
  return (
    <section className="bg-chocolate py-24 text-cream lg:py-32">
      <Container className="text-center">
        <SectionTitle
          onDark
          align="center"
          eyebrow="The luxury collection"
          title="Rare ingredients. Unforgettable presence."
        />
        <p className="mx-auto mt-8 max-w-xl leading-relaxed text-cream/70">
          Our most exclusive fragrances, composed with precious woods, resins
          and florals for evenings that deserve to be remembered.
        </p>
        <Button variant="gold" to="/category/luxury" className="mt-10">
          Explore luxury
        </Button>
      </Container>
    </section>
  )
}

export default PromoBanner