import { z } from 'zod'
import { orderStatuses } from './status'

// Notice what is NOT here: a price. The browser says WHAT to buy,
// never HOW MUCH it costs.
const orderItemSchema = z.object({
  productId: z.string().min(1).max(60),
  size: z.string().min(1).max(40),
  quantity: z.number().int().min(1).max(10),
})

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address.')
  .max(120)

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Your cart is empty.').max(20),
  customer: z.object({
    fullName: z.string().trim().min(2, 'Please enter your full name.').max(80),
    email,
    phone: z
      .string()
      .trim()
      .regex(/^[\d\s()+-]{7,25}$/, 'Please enter a valid phone number.'),
    address: z.string().trim().min(5, 'Please enter your delivery address.').max(200),
    city: z.string().trim().min(2, 'Please enter your city.').max(80),
    state: z.string().trim().min(2, 'Please enter your state or region.').max(80),
    country: z.string().trim().min(2, 'Please enter your country.').max(80),
    notes: z.string().trim().max(500).default(''),
  }),
  paymentMethod: z.enum(['demo-card', 'pay-on-delivery']),
})

export const trackSchema = z.object({
  orderId: z.string().trim().min(5).max(60),
  email,
})

export const statusUpdateSchema = z.object({
  status: z.enum(orderStatuses),
  note: z.string().trim().max(300).default(''),
  location: z.string().trim().max(100).default(''),
  trackingNumber: z.string().trim().max(60).default(''),
  carrier: z.string().trim().max(60).default(''),
})