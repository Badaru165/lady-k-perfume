import { useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import ProductView from '../components/product/ProductView'
import { products } from '../data/products'

function ProductDetail() {
  // The part of the address after /product/
  const params = useParams()
  const id = params.id ?? params.productId

  const product = products.find((item) => item.id === id)

  // Someone typed an address like /product/999
  if (!product) {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <h1 className="text-4xl">Fragrance not found</h1>
          <p className="mt-4 text-ink/70">
            We couldn't find that fragrance. It may have been removed.
          </p>
          <Button variant="dark" to="/shop" className="mt-10">
            View all fragrances
          </Button>
        </Container>
      </section>
    )
  }

  // The key makes React treat each product as a brand new page,
  // so the size and quantity reset when you move to another perfume.
  return <ProductView key={product.id} product={product} />
}

export default ProductDetail