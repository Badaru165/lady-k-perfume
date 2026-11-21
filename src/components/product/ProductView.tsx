import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import Container from '../ui/Container'
import SectionTitle from '../ui/SectionTitle'
import ProductSection from '../home/store/ProductSection'
import NotesList from './NotesList'
import QuantitySelector from './QuantitySelector'
import SizePicker from './SizePicker'
import { MAX_QUANTITY } from '../../context/cartReducer'
import { getCategory } from '../../data/categories'
import { products } from '../../data/products'
import { useCart } from '../../hooks/useCart'
import type { Product } from '../../types'
import { formatPrice } from '../../utils/formatPrice'
import { getRelatedProducts } from '../../utils/related'

type ProductViewProps = {
  product: Product
}

function ProductView({ product }: ProductViewProps) {
  const { items, addItem } = useCart()

  const [sizeIndex, setSizeIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addedMessage, setAddedMessage] = useState('')

  // Start at the top of the page whenever a product opens.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const size = product.sizes[sizeIndex]
  const category = getCategory(product.categories[0])
  const related = getRelatedProducts(product, products, 4)

  // How many of this perfume, in this size, are already in the cart?
  const inCart =
    items.find(
      (line) => line.productId === product.id && line.size === size.label,
    )?.quantity ?? 0

  // The cart allows at most MAX_QUANTITY of one size.
  const remaining = MAX_QUANTITY - inCart
  const maxQuantity = Math.max(remaining, 1)
  const safeQuantity = Math.min(quantity, maxQuantity)
  const canAdd = product.inStock && remaining > 0

  const handleSizeChange = (index: number) => {
    setSizeIndex(index)
    setQuantity(1)
    setAddedMessage('')
  }

  const handleQuantityChange = (value: number) => {
    setQuantity(value)
    setAddedMessage('')
  }

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        name: product.name,
        size: size.label,
        price: size.price,
        image: product.image,
      },
      safeQuantity,
    )

    setAddedMessage(
      `${safeQuantity} × ${product.name} (${size.label}) added to your cart.`,
    )
    setQuantity(1)
  }

  const buttonLabel = !product.inStock
    ? 'Sold out'
    : remaining <= 0
      ? 'Maximum in cart'
      : 'Add to cart'

  return (
    <>
      <section className="bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
        <Container>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.25em] text-ink/60">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link to="/shop" className="hover:text-ink">
                  Shop
                </Link>
              </li>
              {category && (
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  <Link to={`/category/${category.slug}`} className="hover:text-ink">
                    {category.label}
                  </Link>
                </li>
              )}
              <li className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                <span aria-current="page" className="text-ink">
                  {product.name}
                </span>
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-20">
            {/* Picture */}
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="relative aspect-[4/5] overflow-hidden bg-champagne">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="font-display text-7xl tracking-[0.2em] text-ink/30">
                      LK
                    </span>
                  </div>
                )}

                {product.isNew && (
                  <span className="absolute left-4 top-4 bg-noir px-3 py-1 text-[0.6rem] uppercase tracking-[0.3em] text-cream">
                    New
                  </span>
                )}
              </div>
            </div>

            {/* Details */}
            <div>
              {category && (
                <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
                  {category.label}
                </p>
              )}
              <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
                {product.name}
              </h1>
              <p className="mt-4 text-2xl">{formatPrice(size.price)}</p>

              <p className="mt-8 max-w-md leading-relaxed text-ink/80">
                {product.description}
              </p>

              <div className="mt-10 space-y-8 border-t border-champagne pt-10">
                <SizePicker
                  sizes={product.sizes}
                  selectedIndex={sizeIndex}
                  onChange={handleSizeChange}
                  disabled={!product.inStock}
                />

                <div className="flex flex-wrap items-center gap-4">
                  <QuantitySelector
                    value={safeQuantity}
                    max={maxQuantity}
                    onChange={handleQuantityChange}
                    disabled={!canAdd}
                  />

                  <Button
                    variant="dark"
                    onClick={handleAdd}
                    disabled={!canAdd}
                    className="min-w-56 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {buttonLabel}
                  </Button>
                </div>

                {/* Always on the page, so the layout doesn't jump when text appears */}
                <p role="status" className="min-h-6 text-sm text-ink/80">
                  {addedMessage}
                  {addedMessage && (
                    <Link
                      to="/cart"
                      className="ml-2 underline underline-offset-4 hover:text-ink"
                    >
                      View cart
                    </Link>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Fragrance notes */}
          <div className="mt-24 border-t border-champagne pt-16">
            <SectionTitle eyebrow="Fragrance notes" title="How it unfolds" />
            <NotesList notes={product.notes} />
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <ProductSection
          eyebrow="You may also like"
          title="Related fragrances"
          products={related}
          background="ivory"
        />
      )}
    </>
  )
}

export default ProductView