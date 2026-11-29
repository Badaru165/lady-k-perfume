import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import OrderSummary from '../components/cart/OrderSummary'
import FormField from '../components/checkout/FormField'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'
import TrackingTimeline from '../components/orders/TrackingTimeline'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import type { Order } from '../types/order'
import { formatDate } from '../utils/formatDate'
import { trackOrder } from '../utils/orders'

type TrackErrors = {
  orderId?: string
  email?: string
}

const emailPattern = /^\S+@\S+\.\S+$/

function Track() {
  const [params] = useSearchParams()

  // A link like /track?order=LK-... fills in the order number.
  const [orderId, setOrderId] = useState(params.get('order') ?? '')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<TrackErrors>({})
  const [searching, setSearching] = useState(false)
  const [serverError, setServerError] = useState('')

  // undefined = not searched yet, null = searched but nothing found.
  const [result, setResult] = useState<Order | null | undefined>(undefined)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (searching) return

    const found: TrackErrors = {}

    if (orderId.trim().length < 5) {
      found.orderId = 'Please enter your order number.'
    }

    if (!emailPattern.test(email.trim())) {
      found.email = 'Please enter the email you used at checkout.'
    }

    setErrors(found)

    if (found.orderId) {
      document.getElementById('track-orderId')?.focus()
      return
    }

    if (found.email) {
      document.getElementById('track-email')?.focus()
      return
    }

    setSearching(true)
    setServerError('')

    try {
      setResult(await trackOrder(orderId.trim(), email.trim()))
    } catch (error) {
      setResult(undefined)
      setServerError(
        error instanceof Error ? error.message : 'We could not look that up right now.',
      )
    } finally {
      setSearching(false)
    }
  }

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container className="max-w-3xl">
        <header>
          <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
            Where is my order?
          </p>
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
            Track your order
          </h1>
          <p className="mt-6 max-w-lg leading-relaxed text-ink/80">
            Enter your order number and the email you used at checkout. You'll
            find the order number on your confirmation page.
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="mt-10">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <FormField
              id="track-orderId"
              label="Order number"
              value={orderId}
              onChange={(value) => {
                setOrderId(value)
                if (errors.orderId) setErrors((c) => ({ ...c, orderId: undefined }))
              }}
              error={errors.orderId}
            />
            <FormField
              id="track-email"
              label="Email"
              type="email"
              value={email}
              onChange={(value) => {
                setEmail(value)
                if (errors.email) setErrors((c) => ({ ...c, email: undefined }))
              }}
              error={errors.email}
              autoComplete="email"
            />
          </div>

          <Button
            type="submit"
            variant="dark"
            disabled={searching}
            className="mt-2 w-full sm:w-auto sm:min-w-56 disabled:opacity-50"
          >
            {searching ? 'Looking...' : 'Track order'}
          </Button>
        </form>

        {serverError && (
          <p role="alert" className="mt-10 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {serverError}
          </p>
        )}

        {result === null && (
          <p role="alert" className="mt-10 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            We couldn't find an order with those details. Check the order
            number and the email used at checkout.
          </p>
        )}

        {result && (
          <div className="mt-16 space-y-12">
            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-champagne py-6">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-ink/60">
                  Order number
                </p>
                <p className="mt-1 font-medium">{result.id}</p>
                <p className="mt-1 text-sm text-ink/70">
                  Placed on {formatDate(result.createdAt)}
                </p>
              </div>
              <OrderStatusBadge status={result.status} />
            </div>

            <TrackingTimeline order={result} />

            <div className="bg-ivory p-8">
              <OrderSummary
                items={result.items}
                subtotal={result.subtotal}
                shipping={result.shipping}
                total={result.total}
              />
            </div>

            <p className="text-center text-sm">
              <Link
                to={`/order/${result.id}`}
                state={{ order: result }}
                className="underline underline-offset-4 hover:text-ink"
              >
                View the full order details
              </Link>
            </p>
          </div>
        )}
      </Container>
    </section>
  )
}

export default Track