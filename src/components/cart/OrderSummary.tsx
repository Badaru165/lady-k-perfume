import type { CartItem } from '../../types'
import { formatPrice } from '../../utils/formatPrice'

type OrderSummaryProps = {
  items?: CartItem[]
  subtotal: number
  shipping: number
  total: number
}

function OrderSummary({ items, subtotal, shipping, total }: OrderSummaryProps) {
  return (
    <div>
      <h2 className="font-display text-2xl">Order summary</h2>

      {items && (
        <ul className="mt-6 space-y-3 border-b border-champagne pb-6 text-sm">
          {items.map((line) => (
            <li
              key={`${line.productId}-${line.size}`}
              className="flex justify-between gap-4"
            >
              <span>
                {line.name} ({line.size}) × {line.quantity}
              </span>
              <span>{formatPrice(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink/70">Subtotal</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink/70">Shipping</dt>
          <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
        </div>
        <div className="flex justify-between border-t border-ink/20 pt-4 text-base">
          <dt>Total</dt>
          <dd className="font-display text-xl">{formatPrice(total)}</dd>
        </div>
      </dl>
    </div>
  )
}

export default OrderSummary