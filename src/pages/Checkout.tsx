import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import OrderSummary from '../components/cart/OrderSummary'
import FormField from '../components/checkout/FormField'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { getTotals } from '../config/shop'
import { useCart } from '../hooks/useCart'
import type { CustomerDetails, PaymentMethod } from '../types/order'
import { fieldOrder, validateCustomer } from '../utils/checkoutValidation'
import type { FormErrors } from '../utils/checkoutValidation'
import { formatPrice } from '../utils/formatPrice'
import { placeOrder } from '../utils/orders'

const emptyDetails: CustomerDetails = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  country: '',
  notes: '',
}

const paymentOptions: { value: PaymentMethod; title: string; text: string }[] = [
  {
    value: 'demo-card',
    title: 'Card payment (demo)',
    text: 'No card details are asked for, and nothing is charged.',
  },
  {
    value: 'pay-on-delivery',
    title: 'Pay on delivery',
    text: 'Pay when your order arrives.',
  },
]

function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const navigate = useNavigate()

  const [values, setValues] = useState<CustomerDetails>(emptyDetails)
  const [errors, setErrors] = useState<FormErrors>({})
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('demo-card')
  const [submitting, setSubmitting] = useState(false)
  const [placeError, setPlaceError] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Shown for information. The server works out the real total itself.
  const { shipping, total } = getTotals(subtotal)

  const setField = (key: keyof CustomerDetails, value: string) => {
    setValues((current) => ({ ...current, [key]: value }))

    // Remove that field's error as soon as the visitor starts fixing it.
    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || items.length === 0) return

    const found = validateCustomer(values)
    setErrors(found)

    // Send the visitor to the first field that needs fixing.
    const firstKey = fieldOrder.find((key) => found[key])
    if (firstKey) {
      document.getElementById(`checkout-${firstKey}`)?.focus()
      return
    }

    setSubmitting(true)
    setPlaceError('')

    try {
      const order = await placeOrder(items, values, paymentMethod)

      clearCart()
      // The order travels with the page, so even a guest can see it after ordering.
      navigate(`/order/${order.id}`, { replace: true, state: { order } })
    } catch (error) {
      setPlaceError(
        error instanceof Error ? error.message : 'We could not place your order.',
      )
      setSubmitting(false)
    }
  }

  if (items.length === 0 && !submitting) {
    return (
      <section className="min-h-screen bg-cream pb-24 pt-40">
        <Container className="text-center">
          <h1 className="text-4xl">Your cart is empty</h1>
          <p className="mx-auto mt-4 max-w-sm text-ink/70">
            Add a fragrance to your cart before checking out.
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
            Almost there
          </p>
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">Checkout</h1>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
          <form onSubmit={handleSubmit} noValidate>
            <p className="rounded border border-ink/20 bg-ivory p-4 text-sm text-ink/80">
              <strong>Payment is simulated:</strong> no card details are asked for
              and nothing is charged. Your order itself is real and is saved on
              the server.
            </p>

            <h2 className="mt-12 font-display text-2xl">Delivery details</h2>
            <p className="mt-2 text-sm text-ink/70">
              All fields are required, except notes.
            </p>

            <div className="mt-8 grid gap-x-8 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormField
                  id="checkout-fullName"
                  label="Full name"
                  value={values.fullName}
                  onChange={(value) => setField('fullName', value)}
                  error={errors.fullName}
                  autoComplete="name"
                />
              </div>
              <FormField
                id="checkout-email"
                label="Email"
                type="email"
                value={values.email}
                onChange={(value) => setField('email', value)}
                error={errors.email}
                autoComplete="email"
              />
              <FormField
                id="checkout-phone"
                label="Phone"
                type="tel"
                value={values.phone}
                onChange={(value) => setField('phone', value)}
                error={errors.phone}
                autoComplete="tel"
              />
              <div className="sm:col-span-2">
                <FormField
                  id="checkout-address"
                  label="Delivery address"
                  value={values.address}
                  onChange={(value) => setField('address', value)}
                  error={errors.address}
                  autoComplete="street-address"
                />
              </div>
              <FormField
                id="checkout-city"
                label="City"
                value={values.city}
                onChange={(value) => setField('city', value)}
                error={errors.city}
                autoComplete="address-level2"
              />
              <FormField
                id="checkout-state"
                label="State or region"
                value={values.state}
                onChange={(value) => setField('state', value)}
                error={errors.state}
                autoComplete="address-level1"
              />
              <div className="sm:col-span-2">
                <FormField
                  id="checkout-country"
                  label="Country"
                  value={values.country}
                  onChange={(value) => setField('country', value)}
                  error={errors.country}
                  autoComplete="country-name"
                />
              </div>
              <div className="sm:col-span-2">
                <FormField
                  id="checkout-notes"
                  label="Order notes"
                  optional
                  multiline
                  value={values.notes}
                  onChange={(value) => setField('notes', value)}
                />
              </div>
            </div>

            <fieldset className="mt-8">
              <legend className="font-display text-2xl">Payment method</legend>

              <div className="mt-6 space-y-4">
                {paymentOptions.map((option) => (
                  <label key={option.value} className="block cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value={option.value}
                      checked={paymentMethod === option.value}
                      onChange={() => setPaymentMethod(option.value)}
                      className="peer sr-only"
                    />
                    <span className="block border border-ink/30 p-5 transition-colors hover:border-ink peer-checked:border-noir peer-checked:bg-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                      <span className="block text-base">{option.title}</span>
                      <span className="mt-1 block text-sm text-ink/70">
                        {option.text}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-10">
              <Button
                type="submit"
                variant="dark"
                disabled={submitting}
                className="w-full sm:w-auto sm:min-w-72 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? 'Placing your order...'
                  : `Place order · ${formatPrice(total)}`}
              </Button>

              <p role="alert" className="mt-4 min-h-6 text-sm text-red-700">
                {placeError}
              </p>
            </div>
          </form>

          <aside
            aria-label="Order summary"
            className="h-fit bg-ivory p-8 lg:sticky lg:top-28"
          >
            <OrderSummary
              items={items}
              subtotal={subtotal}
              shipping={shipping}
              total={total}
            />
            <Link
              to="/cart"
              className="mt-6 block text-center text-xs uppercase tracking-[0.25em] text-ink/70 underline underline-offset-4 hover:text-ink"
            >
              Edit cart
            </Link>
          </aside>
        </div>
      </Container>
    </section>
  )
}

export default Checkout