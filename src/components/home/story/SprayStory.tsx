import Button from '../../ui/Button'
import Container from '../../ui/Container'
import SectionTitle from '../../ui/SectionTitle'

// Looks in src/assets for any file starting with "woman-spraying",
// whatever its ending (.jpg, .jpeg, .png, .webp).
const found = import.meta.glob<string>('../../../assets/woman-spraying.*', {
  eager: true,
  import: 'default',
})
const SPRAY_IMAGE: string | undefined = Object.values(found)[0]

function SprayStory() {
  return (
    <section className="bg-chocolate py-24 text-cream lg:py-32">
      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          {/* A thin gold frame, offset behind the photo */}
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-4 translate-y-4 border border-gold/40"
          />
          <div className="relative aspect-[4/5] overflow-hidden bg-noir">
            {SPRAY_IMAGE ? (
              <img
                src={SPRAY_IMAGE}
                alt="A woman spraying perfume"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs uppercase leading-relaxed tracking-[0.2em] text-cream/60">
                Picture not found.
                <br />
                Put a file named woman-spraying in the src/assets folder.
              </div>
            )}
          </div>
        </div>

        <div>
          <SectionTitle
            onDark
            eyebrow="The ritual"
            title="Wear it like a signature"
          />
          <p className="mt-8 max-w-lg leading-relaxed text-cream/75">
            A fragrance is the last thing you put on and the first thing
            people remember. One quiet spray, and the day feels different.
          </p>
          <Button variant="gold" to="/shop" className="mt-10">
            Find your scent
          </Button>
        </div>
      </Container>
    </section>
  )
}

export default SprayStory