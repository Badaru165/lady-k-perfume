import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import OrderSummary from '../components/cart/OrderSummary'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'
import TrackingTimeline from '../components/orders/TrackingTimeline'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { formatDate } from '../utils/formatDate'
import { getOrder, paymentLabel } from '../utils/orders'

function OrderConfirmation() {
  const { id } = useParams()
  const order = getOrder(id)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!order) {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <h1 className="text-4xl">Order not found</h1>
          <p className="mx-auto mt-4 max-w-md text-ink/70">
            We couldn't find that order. Orders are only saved in the browser
            where they were placed.
          </p>
          <Button variant="dark" to="/shop" className="mt-10">
            Continue shopping
          </Button>
        </Container>
      </section>
    )
  }

  const firstName = order.customer.fullName.split(' ')[0]

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container className="max-w-4xl">
        <header className="text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
            Your order
          </p>
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
            Thank you, {firstName}
          </h1>
          <p className="mt-6 text-ink/80">
            Your order number is{' '}
            <strong className="font-medium">{order.id}</strong>
          </p>
          <p className="mt-1 text-sm text-ink/70">
            Placed on {formatDate(order.createdAt)}
          </p>
          <p className="mt-4">
            <OrderStatusBadge status={order.status} />
          </p>
        </header>

        <p className="mt-10 rounded border border-ink/20 bg-ivory p-4 text-center text-sm text-ink/80">
          <strong>Demo order:</strong> no payment was taken and nothing was sent
          to anyone. This page is saved only in this browser.
        </p>

        <div className="mt-16">
          <TrackingTimeline order={order} />
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-2">
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-2xl">Delivery</h2>
              <address className="mt-4 text-sm not-italic leading-relaxed text-ink/80">
                {order.customer.fullName}
                <br />
                {order.customer.address}
                <br />
                {order.customer.city}, {order.customer.state}
                <br />
                {order.customer.country}
              </address>
            </div>

            <div>
              <h2 className="font-display text-2xl">Contact</h2>
              <p className="mt-4 text-sm leading-relaxed text-ink/80">
                {order.customer.email}
                <br />
                {order.customer.phone}
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl">Payment</h2>
              <p className="mt-4 text-sm text-ink/80">
                {paymentLabel(order.paymentMethod)}
              </p>
            </div>

            {order.customer.notes && (
              <div>
                <h2 className="font-display text-2xl">Your notes</h2>
                <p className="mt-4 text-sm text-ink/80">{order.customer.notes}</p>
              </div>
            )}
          </div>

          <div className="h-fit bg-ivory p-8">
            <OrderSummary
              items={order.items}
              subtotal={order.subtotal}
              shipping={order.shipping}
              total={order.total}
            />
          </div>
        </div>

        <div className="mt-16 text-center">
          <Button variant="dark" to="/shop">
            Continue shopping
          </Button>
        </div>
      </Container>
    </section>
  )
}

export default OrderConfirmation