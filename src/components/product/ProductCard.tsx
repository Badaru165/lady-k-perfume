import { Link } from 'react-router-dom'
import type { Product } from '../../types'
import { formatPrice } from '../../utils/formatPrice'

type ProductCardProps = {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-champagne">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center transition-transform duration-700 group-hover:scale-105">
            <span className="font-display text-5xl tracking-[0.2em] text-ink/30">
              LK
            </span>
          </div>
        )}

        {product.isNew && (
          <span className="absolute left-3 top-3 bg-noir px-3 py-1 text-[0.6rem] uppercase tracking-[0.3em] text-cream">
            New
          </span>
        )}
      </div>

      <h3 className="mt-5 text-xl">{product.name}</h3>
      <p className="mt-1 text-sm text-ink/70">
  {formatPrice(Math.min(...product.sizes.map((size) => size.price)))}
</p>
    </Link>
  )
}

export default ProductCard