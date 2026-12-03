import { Resend } from 'resend'
import { config } from '../config'

const recipients = [
  'jimarthabadaru47@gmail.com',
  'kejokpa@gmail.com',
]

// Prevent customer information from being interpreted as HTML.
function escapeHtml(value: string | number) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return entities[character]
  })
}

export async function sendNewOrderEmail(order: {
  id: string
  customer: {
    fullName: string
    email: string
    phone: string
  }
  total: number
  items: {
    name: string
    size: string
    quantity: number
    price: number
  }[]
}) {
  if (!config.resendApiKey) {
    throw new Error('RESEND_API_KEY is not configured.')
  }

  const resend = new Resend(config.resendApiKey)

  const { data, error } = await resend.emails.send({
    from: 'Lady K Perfume Shop <onboarding@resend.dev>',
    to: recipients,
    subject: `New order received: ${order.id}`,
    html: `
      <h2>New Lady K Perfume Shop Order</h2>
      <p>A new order has been placed.</p>

      <h3>Customer Details</h3>
      <p>Name: ${escapeHtml(order.customer.fullName)}</p>
      <p>Email: ${escapeHtml(order.customer.email)}</p>
      <p>Phone: ${escapeHtml(order.customer.phone)}</p>

      <h3>Order Details</h3>
      <p>Order Number: ${escapeHtml(order.id)}</p>
      <p>Total: ₦${order.total.toLocaleString('en-NG')}</p>

      <h3>Items</h3>
      <ul>
        ${order.items.map(item => `
          <li>
            ${escapeHtml(item.name)} -
            ${escapeHtml(item.size)} x ${item.quantity}
          </li>
        `).join('')}
      </ul>

      <p>
        Payment is awaiting verification.
        Please confirm the transfer in your bank account
        before marking the order as paid.
      </p>
    `,
  })

  if (error) {
    throw new Error(`Failed to send order notification: ${error.message}`)
  }

  return data
}