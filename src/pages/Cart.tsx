import { Link } from 'react-router-dom'
import CartLine from '../components/cart/CartLine'
import OrderSummary from '../components/cart/OrderSummary'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { FREE_SHIPPING_THRESHOLD, getTotals } from '../config/shop'
import { useCart } from '../hooks/useCart'
import { formatPrice } from '../utils/formatPrice'

function Cart() {
  const { items, subtotal, count } = useCart()
  const { shipping, total } = getTotals(subtotal)
  const amountForFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0)

  if (items.length === 0) {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <h1 className="text-4xl">Your cart is empty</h1>
          <p className="mx-auto mt-4 max-w-sm text-ink/70">
            When you add a fragrance, it will wait for you here.
          </p>
          <Button variant="dark" to="/shop" className="mt-10">
            Explore the collection
          </Button>
        </Container>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container>
        <header>
          <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
            Your bag
          </p>
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
            Shopping cart
          </h1>
          <p className="mt-4 text-sm text-ink/70">
            {count === 1 ? '1 item' : `${count} items`}
          </p>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <ul className="divide-y divide-champagne border-y border-champagne">
            {items.map((line) => (
              <CartLine key={`${line.productId}-${line.size}`} line={line} />
            ))}
          </ul>

          <aside
            aria-label="Order summary"
            className="h-fit bg-ivory p-8 lg:sticky lg:top-28"
          >
            <OrderSummary subtotal={subtotal} shipping={shipping} total={total} />

            {shipping > 0 && (
              <p className="mt-6 text-sm text-ink/70">
                Add {formatPrice(amountForFreeShipping)} more for free shipping.
              </p>
            )}

            <Button variant="dark" to="/checkout" className="mt-8 w-full">
              Checkout
            </Button>

            <Link
              to="/shop"
              className="mt-6 block text-center text-xs uppercase tracking-[0.25em] text-ink/70 underline underline-offset-4 hover:text-ink"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      </Container>
    </section>
  )
}

export default Cart