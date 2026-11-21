import { Link } from 'react-router-dom'
import QuantitySelector from '../product/QuantitySelector'
import { MAX_QUANTITY } from '../../context/cartReducer'
import { useCart } from '../../hooks/useCart'
import type { CartItem } from '../../types'
import { formatPrice } from '../../utils/formatPrice'

type CartLineProps = {
  line: CartItem
}

function CartLine({ line }: CartLineProps) {
  const { setQuantity, removeItem } = useCart()

  return (
    <li className="flex gap-5 py-8 sm:gap-8">
      <Link
        to={`/product/${line.productId}`}
        className="block w-24 shrink-0 sm:w-32"
      >
        <div className="aspect-[3/4] overflow-hidden bg-champagne">
          {line.image ? (
            <img
              src={line.image}
              alt={line.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-display text-3xl tracking-[0.2em] text-ink/30">
                LK
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-4">
          <div>
            <h2 className="text-xl">
              <Link to={`/product/${line.productId}`} className="hover:underline">
                {line.name}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-ink/70">{line.size}</p>
            <p className="mt-1 text-sm text-ink/70">
              {formatPrice(line.price)} each
            </p>
          </div>
          <p className="text-lg">{formatPrice(line.price * line.quantity)}</p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
          <QuantitySelector
            value={line.quantity}
            max={MAX_QUANTITY}
            onChange={(value) => setQuantity(line.productId, line.size, value)}
          />

          <button
            type="button"
            onClick={() => removeItem(line.productId, line.size)}
            aria-label={`Remove ${line.name} (${line.size}) from your cart`}
            className="text-xs uppercase tracking-[0.25em] text-ink/70 underline underline-offset-4 hover:text-ink"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}

export default CartLine