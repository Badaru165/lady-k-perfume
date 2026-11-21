import CatalogView from '../components/shop/CatalogView'
import { products } from '../data/products'

function Shop() {
  return (
    <CatalogView
      eyebrow="The collection"
      title="All fragrances"
      description="Every scent in the house, from everyday sprays to our most exclusive blends."
      products={products}
    />
  )
}

export default Shop