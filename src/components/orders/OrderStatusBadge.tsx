import type { OrderStatus } from '../../types/order'
import { statusBadgeStyles, statusLabels } from '../../utils/orderStatus'

type OrderStatusBadgeProps = {
  status: OrderStatus
}

function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] ${statusBadgeStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  )
}

export default OrderStatusBadge