import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import OrderSummary from '../components/cart/OrderSummary'
import FormField from '../components/checkout/FormField'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { getTotals} from '../config/shop'
import { nigeriaStates, getStateLGAs } from '../config/nigeriaLocations'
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
  country: 'Nigeria',
  lga: '',
  notes: '',
}
function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const navigate = useNavigate()
  const [values, setValues] = useState<CustomerDetails>(emptyDetails)
  const [errors, setErrors] = useState<FormErrors>({})
  const [paymentMethod] = useState<PaymentMethod>('bank-transfer')
  const [submitting, setSubmitting] = useState(false)
  const [placeError, setPlaceError] = useState('')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  const { shipping, total } = getTotals(subtotal, values.city)
  const selectedState = nigeriaStates.find(
    (state) => state.name === values.state,
  )
  const availableLGAs = selectedState
    ? getStateLGAs(selectedState.code)
    : []
  const setField = (key: keyof CustomerDetails, value: string) => {
    setValues((current) => ({
      ...current,
      [key]: value,
      ...(key === 'state' ? { lga: '' } : {}),
    }))
    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
    }
    if (key === 'state' && errors.lga) {
      setErrors((current) => {
        const next = { ...current }
        delete next.lga
        return next
      })
    }
  }
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || items.length === 0) return
    const found = validateCustomer(values)
    setErrors(found)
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
      navigate(`/order/${order.id}`, {
        replace: true,
        state: { order },
      })
    } catch (error) {
      setPlaceError(
        error instanceof Error
          ? error.message
          : 'We could not place your order.',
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
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
            Checkout
          </h1>
        </header>
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
          <form onSubmit={handleSubmit} noValidate>
            <h2 className="font-display text-2xl">Delivery details</h2>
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
              <div>
                <label
                  htmlFor="checkout-state"
                  className="text-xs uppercase tracking-[0.3em] text-ink/60"
                >
                  State
                </label>
                <select
                  id="checkout-state"
                  value={values.state}
                  onChange={(event) =>
                    setField('state', event.target.value)
                  }
                  className="w-full border-b border-ink/40 bg-transparent px-1 py-3 text-ink focus:border-ink focus:outline-none"
                  aria-invalid={errors.state ? true : undefined}
                >
                  <option value="">Select state</option>
                  {nigeriaStates.map((state) => (
                    <option key={state.code} value={state.name}>
                      {state.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 min-h-5 text-sm text-red-700">
                  {errors.state}
                </p>
              </div>
              <div>
                <label
                  htmlFor="checkout-lga"
                  className="text-xs uppercase tracking-[0.3em] text-ink/60"
                >
                  Local Government Area
                </label>
                <select
                  id="checkout-lga"
                  value={values.lga}
                  onChange={(event) => setField('lga', event.target.value)}
                  disabled={!values.state}
                  className="w-full border-b border-ink/40 bg-transparent px-1 py-3 text-ink focus:border-ink focus:outline-none disabled:opacity-50"
                  aria-invalid={errors.lga ? true : undefined}
                >
                  <option value="">
                    {values.state ? 'Select LGA' : 'Select state first'}
                  </option>
                  {availableLGAs.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
                <p className="mt-1 min-h-5 text-sm text-red-700">
                  {errors.lga}
                </p>
              </div>
              <FormField
                id="checkout-city"
                label="City"
                value={values.city}
                onChange={(value) => setField('city', value)}
                error={errors.city}
                autoComplete="address-level2"
              />
              <div>
                <label
                  htmlFor="checkout-country"
                  className="text-xs uppercase tracking-[0.3em] text-ink/60"
                >
                  Country
                </label>
                <select
                  id="checkout-country"
                  value="Nigeria"
                  disabled
                  className="w-full border-b border-ink/40 bg-transparent px-1 py-3 text-ink"
                >
                  <option value="Nigeria">Nigeria</option>
                </select>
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
            <div className="mt-10 border border-ink/20 bg-ivory p-6">
              <h2 className="font-display text-2xl">Payment method</h2>
              <div className="mt-5 border border-ink/30 bg-cream p-5">
                <p className="font-medium">Bank transfer</p>
                <p className="mt-4 text-sm text-ink/70">Bank name</p>
                <p className="font-medium">Paystack-Titan</p>
                <p className="mt-4 text-sm text-ink/70">Account number</p>
                <p className="font-medium tracking-wider">9839249731</p>
                <p className="mt-4 text-sm text-ink/70">Account name</p>
                <p className="font-medium">BUMPA/Ladykbodyempire</p>
                <p className="mt-5 text-sm leading-relaxed text-ink/70">
                  Please transfer the order total to the account above.
                  Your order will be confirmed after payment verification.
                </p>
              </div>
            </div>
            <div className="mt-8 border border-ink/20 bg-ivory p-5">
              <h3 className="text-sm font-medium">Delivery fee estimate</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                Delivery within Benin City is estimated at ₦4,000.
                Delivery outside Benin City is estimated at ₦7,000.
                Orders of ₦100,000 or more qualify for free delivery.
                These fees are estimates and may change depending on the
                delivery location. We will contact you if the actual fee
                differs.
              </p>
            </div>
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