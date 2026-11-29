import { Link, useLocation, useParams } from 'react-router-dom'
import OrderSummary from '../components/cart/OrderSummary'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'
import TrackingTimeline from '../components/orders/TrackingTimeline'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { useLoad } from '../hooks/useLoad'
import type { Order } from '../types/order'
import { formatDate } from '../utils/formatDate'
import { fetchOrder, paymentLabel } from '../utils/orders'

type OrderViewProps = {
  id: string
  justPlaced: Order | undefined
}

function OrderView({ id, justPlaced }: OrderViewProps) {
  // Just placed: the order came with the page. Otherwise, ask the server
  // (works for the order's owner when signed in, and for admins).
  const { data: order, error, loading } = useLoad<Order | null>(() =>
    justPlaced ? Promise.resolve(justPlaced) : fetchOrder(id),
  )

  if (loading) {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <p role="status" className="text-ink/70">
            Loading your order...
          </p>
        </Container>
      </section>
    )
  }

  if (error || !order) {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <h1 className="text-4xl">Order not found</h1>
          <p className="mx-auto mt-4 max-w-md text-ink/70">
            {error ||
              "We couldn't open that order here. You can follow it with your order number and email."}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button variant="dark" to="/track">
              Track an order
            </Button>
            <Button variant="outline-dark" to="/shop">
              Continue shopping
            </Button>
          </div>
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
          <p className="mt-6 text-sm text-ink/70">
            Keep your order number. You can follow your order any time on the{' '}
            <Link to="/track" className="underline underline-offset-4 hover:text-ink">
              tracking page
            </Link>{' '}
            with the email you used.
          </p>
        </header>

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

function OrderConfirmation() {
  const { id = '' } = useParams()
  const location = useLocation()

  const passed = (location.state as { order?: Order } | null)?.order
  const justPlaced = passed && passed.id === id ? passed : undefined

  // The key starts a fresh view when the order number changes.
  return <OrderView key={id} id={id} justPlaced={justPlaced} />
}

export default OrderConfirmation