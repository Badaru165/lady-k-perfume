import { Check } from 'lucide-react'
import type { Order } from '../../types/order'
import { formatDateTime } from '../../utils/formatDate'
import { statusFlow, statusLabels } from '../../utils/orderStatus'

type TrackingTimelineProps = {
  order: Order
}

function TrackingTimeline({ order }: TrackingTimelineProps) {
  const cancelled = order.status === 'cancelled'
  const currentIndex = statusFlow.indexOf(order.status)

  // Newest update first. ISO dates sort correctly as plain text.
  const updates = [...order.events].sort((a, b) => b.at.localeCompare(a.at))

  return (
    <section aria-labelledby="tracking-heading">
      <h2 id="tracking-heading" className="font-display text-2xl">
        Order tracking
      </h2>

      {cancelled ? (
        <p className="mt-6 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          This order was cancelled.
        </p>
      ) : (
        <ol className="mt-8 flex flex-col gap-5 sm:flex-row sm:justify-between sm:gap-2">
          {statusFlow.map((status, index) => {
            const isCurrent = index === currentIndex
            // The last step counts as finished once it is reached.
            const isComplete =
              index < currentIndex || (isCurrent && status === 'delivered')
            const isReached = index <= currentIndex

            return (
              <li
                key={status}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex items-center gap-3 sm:flex-1 sm:flex-col sm:text-center"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs ${
                    isReached
                      ? 'border-noir bg-noir text-cream'
                      : 'border-ink/30 text-ink/50'
                  }`}
                >
                  {isComplete ? <Check size={16} strokeWidth={2} /> : index + 1}
                </span>
                <span
                  className={`text-xs uppercase tracking-[0.15em] ${
                    isReached ? 'text-ink' : 'text-ink/50'
                  }`}
                >
                  {statusLabels[status]}
                  <span className="sr-only">
                    {isComplete
                      ? ' (completed)'
                      : isCurrent
                        ? ' (current step)'
                        : ' (upcoming)'}
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      )}

      {(order.carrier || order.trackingNumber) && (
        <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
          {order.carrier && (
            <div>
              <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
                Carrier
              </dt>
              <dd className="mt-1">{order.carrier}</dd>
            </div>
          )}
          {order.trackingNumber && (
            <div>
              <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
                Tracking number
              </dt>
              <dd className="mt-1 font-medium">{order.trackingNumber}</dd>
            </div>
          )}
        </dl>
      )}

      <h3 className="mt-12 text-xs uppercase tracking-[0.3em] text-ink/60">
        Updates
      </h3>

      <ol className="mt-6 space-y-6 border-l border-ink/20 pl-6">
        {updates.map((event, index) => (
          <li key={`${event.at}-${index}`} className="relative">
            <span
              aria-hidden="true"
              className={`absolute -left-[1.85rem] top-1.5 h-2.5 w-2.5 rounded-full ${
                index === 0 ? 'bg-noir' : 'bg-ink/30'
              }`}
            />
            <p className="text-sm font-medium">{statusLabels[event.status]}</p>
            <p className="mt-1 text-sm text-ink/80">{event.note}</p>
            <p className="mt-1 text-xs text-ink/60">
              {formatDateTime(event.at)}
              {event.location ? ` · ${event.location}` : ''}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TrackingTimeline