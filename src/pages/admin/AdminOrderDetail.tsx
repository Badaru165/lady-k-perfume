import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import OrderSummary from '../../components/cart/OrderSummary'
import FormField from '../../components/checkout/FormField'
import OrderStatusBadge from '../../components/orders/OrderStatusBadge'
import TrackingTimeline from '../../components/orders/TrackingTimeline'
import Button from '../../components/ui/Button'
import { useLoad } from '../../hooks/useLoad'
import { ApiError } from '../../lib/api'
import type { Order, OrderStatus } from '../../types/order'
import { formatDateTime } from '../../utils/formatDate'
import { getNextStatuses, statusLabels } from '../../utils/orderStatus'
import {
  fetchAdminOrder,
  generateTrackingNumber,
  paymentLabel,
  updateOrderStatus,
} from '../../utils/orders'

type FormErrors = {
  carrier?: string
  trackingNumber?: string
}

type ManagerProps = {
  initialOrder: Order
}

function OrderManager({ initialOrder }: ManagerProps) {
  const [order, setOrder] = useState(initialOrder)

  const nextStatuses = getNextStatuses(order.status)

  const [status, setStatus] = useState<OrderStatus | ''>(nextStatuses[0] ?? '')
  const [note, setNote] = useState('')
  const [location, setLocation] = useState('')
  const [carrier, setCarrier] = useState(initialOrder.carrier ?? '')
  const [trackingNumber, setTrackingNumber] = useState(initialOrder.trackingNumber ?? '')
  const [errors, setErrors] = useState<FormErrors>({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!status || saving) return

    // Shipping an order needs a carrier and a tracking number.
    const found: FormErrors = {}

    if (status === 'shipped') {
      if (!carrier.trim()) found.carrier = 'Enter the carrier or courier name.'
      if (!trackingNumber.trim()) {
        found.trackingNumber = 'Enter a tracking number, or press Generate.'
      }
    }

    setErrors(found)

    if (found.carrier) {
      document.getElementById('admin-carrier')?.focus()
      return
    }

    if (found.trackingNumber) {
      document.getElementById('admin-trackingNumber')?.focus()
      return
    }

    setSaving(true)
    setMessage('')

    try {
      const updated = await updateOrderStatus(order.id, {
        status,
        note,
        location,
        trackingNumber,
        carrier,
      })

      // Reset the form for the next update.
      const following = getNextStatuses(updated.status)
      setOrder(updated)
      setStatus(following[0] ?? '')
      setNote('')
      setLocation('')
      setCarrier(updated.carrier ?? '')
      setTrackingNumber(updated.trackingNumber ?? '')
      setMessage(
        `Status updated to "${statusLabels[updated.status]}". The customer can now see it.`,
      )
    } catch (error) {
      if (error instanceof ApiError && error.fields) setErrors(error.fields as FormErrors)
      setMessage(error instanceof Error ? error.message : 'Could not save the update.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <Link
        to="/admin/orders"
        className="text-xs uppercase tracking-[0.25em] underline underline-offset-4 hover:text-ink"
      >
        Back to orders
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Order {order.id}</h2>
          <p className="mt-1 text-sm text-ink/70">
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-10 grid gap-12 xl:grid-cols-2">
        <div className="space-y-10">
          <div>
            <h3 className="text-xs uppercase tracking-[0.3em] text-ink/60">Customer</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">
              {order.customer.fullName}
              <br />
              {order.customer.email}
              <br />
              {order.customer.phone}
            </p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.3em] text-ink/60">Deliver to</h3>
            <address className="mt-3 text-sm not-italic leading-relaxed text-ink/80">
              {order.customer.address}
              <br />
              {order.customer.city}, {order.customer.state}
              <br />
              {order.customer.country}
            </address>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.3em] text-ink/60">Payment</h3>
            <p className="mt-3 text-sm text-ink/80">{paymentLabel(order.paymentMethod)}</p>
          </div>

          {order.customer.notes && (
            <div>
              <h3 className="text-xs uppercase tracking-[0.3em] text-ink/60">
                Customer notes
              </h3>
              <p className="mt-3 text-sm text-ink/80">{order.customer.notes}</p>
            </div>
          )}

          <div className="bg-ivory p-6">
            <OrderSummary
              items={order.items}
              subtotal={order.subtotal}
              shipping={order.shipping}
              total={order.total}
            />
          </div>
        </div>

        <div className="space-y-12">
          <div>
            <h3 className="font-display text-2xl">Update status</h3>

            {nextStatuses.length === 0 ? (
              <p className="mt-4 rounded border border-ink/20 bg-ivory p-4 text-sm text-ink/80">
                This order is {statusLabels[order.status].toLowerCase()}, so it
                can't be changed any more.
              </p>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6">
                <div>
                  <label
                    htmlFor="admin-status"
                    className="text-xs uppercase tracking-[0.3em] text-ink/60"
                  >
                    New status
                  </label>
                  <select
                    id="admin-status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as OrderStatus)}
                    className="mt-1 w-full border-b border-ink/40 bg-transparent py-3 text-ink focus:border-ink focus:outline-none"
                  >
                    {nextStatuses.map((item) => (
                      <option key={item} value={item}>
                        {statusLabels[item]}
                      </option>
                    ))}
                  </select>
                </div>

                {status === 'shipped' && (
                  <div className="mt-6 grid gap-x-6 sm:grid-cols-2">
                    <FormField
                      id="admin-carrier"
                      label="Carrier"
                      value={carrier}
                      onChange={(value) => {
                        setCarrier(value)
                        if (errors.carrier) setErrors((c) => ({ ...c, carrier: undefined }))
                      }}
                      error={errors.carrier}
                    />
                    <div>
                      <FormField
                        id="admin-trackingNumber"
                        label="Tracking number"
                        value={trackingNumber}
                        onChange={(value) => {
                          setTrackingNumber(value)
                          if (errors.trackingNumber) {
                            setErrors((c) => ({ ...c, trackingNumber: undefined }))
                          }
                        }}
                        error={errors.trackingNumber}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setTrackingNumber(generateTrackingNumber())
                          setErrors((c) => ({ ...c, trackingNumber: undefined }))
                        }}
                        className="-mt-3 mb-6 text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
                      >
                        Generate
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <FormField
                    id="admin-location"
                    label="Location"
                    optional
                    value={location}
                    onChange={setLocation}
                  />
                  <FormField
                    id="admin-note"
                    label="Note to the customer"
                    optional
                    multiline
                    value={note}
                    onChange={setNote}
                  />
                </div>

                <Button
                  type="submit"
                  variant="dark"
                  disabled={saving}
                  className="w-full sm:w-auto sm:min-w-56 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save update'}
                </Button>
              </form>
            )}

            <p role="status" className="mt-4 min-h-6 text-sm text-ink/80">
              {message}
            </p>
          </div>

          <TrackingTimeline order={order} />
        </div>
      </div>
    </div>
  )
}

type LoaderProps = { id: string }

function OrderLoader({ id }: LoaderProps) {
  const { data, error, loading } = useLoad(() => fetchAdminOrder(id))

  if (loading) {
    return (
      <p role="status" className="text-sm text-ink/70">
        Loading the order...
      </p>
    )
  }

  if (error || !data) {
    return (
      <div className="py-10">
        <h2 className="font-display text-2xl">Order not found</h2>
        <p className="mt-3 text-sm text-ink/70">
          {error || "That order doesn't exist."}
        </p>
        <Link
          to="/admin/orders"
          className="mt-6 inline-block text-xs uppercase tracking-[0.25em] underline underline-offset-4 hover:text-ink"
        >
          Back to orders
        </Link>
      </div>
    )
  }

  return <OrderManager initialOrder={data} />
}

function AdminOrderDetail() {
  const { id = '' } = useParams()

  // The key starts a fresh page when you open a different order.
  return <OrderLoader key={id} id={id} />
}

export default AdminOrderDetail