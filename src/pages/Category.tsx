import { useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import CatalogView from '../components/shop/CatalogView'
import { getCategory } from '../data/categories'
import { products } from '../data/products'

function Category() {
  // The part of the address after /category/
  const params = useParams()
  const category = getCategory(params.slug ?? params.category)

  // Someone typed an address like /category/banana
  if (!category) {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <h1 className="text-4xl">Collection not found</h1>
          <p className="mt-4 text-ink/70">
            We couldn't find that collection.
          </p>
          <Button variant="dark" to="/shop" className="mt-10">
            View all fragrances
          </Button>
        </Container>
      </section>
    )
  }

  const categoryProducts = products.filter((product) =>
    product.categories.includes(category.slug),
  )

  return (
    <CatalogView
      eyebrow="Collection"
      title={category.title}
      description={category.description}
      products={categoryProducts}
      activeCategory={category.slug}
    />
  )
}

export default Category