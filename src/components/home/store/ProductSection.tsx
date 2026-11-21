import Button from '../../ui/Button'
import Container from '../../ui/Container'
import SectionTitle from '../../ui/SectionTitle'
import ProductCard from '../../product/ProductCard'
import type { Product } from '../../../types'

type ProductSectionProps = {
  eyebrow: string
  title: string
  products: Product[]
  background?: 'cream' | 'ivory'
  cta?: { label: string; to: string }
}

const backgroundStyles: Record<'cream' | 'ivory', string> = {
  cream: 'bg-cream',
  ivory: 'bg-ivory',
}

function ProductSection({
  eyebrow,
  title,
  products,
  background = 'cream',
  cta,
}: ProductSectionProps) {
  return (
    <section className={`${backgroundStyles[background]} py-24 lg:py-32`}>
      <Container>
        <SectionTitle eyebrow={eyebrow} title={title} align="center" />

        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {cta && (
          <div className="mt-16 text-center">
            <Button variant="outline-dark" to={cta.to}>
              {cta.label}
            </Button>
          </div>
        )}
      </Container>
    </section>
  )
}

export default ProductSection