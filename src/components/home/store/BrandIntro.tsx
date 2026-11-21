import Button from '../../ui/Button'
import Container from '../../ui/Container'
import SectionTitle from '../../ui/SectionTitle'
import { brandImage } from '../../../data/siteImages'

function BrandIntro() {
  return (
    <section className="bg-cream py-24 lg:py-32">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="aspect-[4/5] overflow-hidden bg-champagne">
          {brandImage ? (
            <img
              src={brandImage}
              alt="LADY K fragrances"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.3em] text-ink/50">
              Brand image
            </div>
          )}
        </div>

        <div>
          <SectionTitle
            eyebrow="Our philosophy"
            title="Fragrance is the most personal luxury"
          />
          <p className="mt-8 max-w-lg leading-relaxed text-ink/80">
            LADY K PERFUME SHOP brings together scents chosen for their
            character, their craftsmanship and the way they linger in a
            memory. Every bottle is selected with care, so you can find a
            fragrance that feels like you.
          </p>
          <Button variant="outline-dark" to="/about" className="mt-10">
            Our story
          </Button>
        </div>
      </Container>
    </section>
  )
}

export default BrandIntro