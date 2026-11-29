import { useLoad } from '../../hooks/useLoad'
import { fetchCustomers } from '../../utils/adminApi'
import { formatDate } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'

function AdminCustomers() {
  const { data: customers, error, loading } = useLoad(fetchCustomers)

  return (
    <div>
      <h2 className="font-display text-2xl">Customers</h2>
      <p className="mt-2 max-w-xl text-sm text-ink/70">
        People who created an account or placed an order.
      </p>

      {loading && (
        <p role="status" className="mt-6 text-sm text-ink/70">
          Loading customers...
        </p>
      )}

      {error && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {error}
        </p>
      )}

      {customers && customers.length === 0 && (
        <p className="mt-6 border-y border-champagne py-12 text-center text-sm text-ink/70">
          No customers yet.
        </p>
      )}

      {customers && customers.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Customers</caption>
            <thead>
              <tr className="border-b border-ink/20 text-xs uppercase tracking-[0.2em] text-ink/60">
                <th scope="col" className="py-3 pr-4 font-normal">Customer</th>
                <th scope="col" className="py-3 pr-4 font-normal">Account</th>
                <th scope="col" className="py-3 pr-4 font-normal">Orders</th>
                <th scope="col" className="py-3 pr-4 font-normal">Total spent</th>
                <th scope="col" className="py-3 font-normal">Last order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne">
              {customers.map((customer) => (
                <tr key={customer.email}>
                  <th scope="row" className="py-4 pr-4 font-medium">
                    {customer.name}
                    <span className="block text-xs font-normal text-ink/60">
                      {customer.email}
                    </span>
                  </th>
                  <td className="py-4 pr-4">{customer.hasAccount ? 'Yes' : 'Guest'}</td>
                  <td className="py-4 pr-4">{customer.orders}</td>
                  <td className="py-4 pr-4">{formatPrice(customer.spent)}</td>
                  <td className="py-4 text-ink/80">
                    {customer.lastOrderAt ? formatDate(customer.lastOrderAt) : 'No orders'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminCustomers