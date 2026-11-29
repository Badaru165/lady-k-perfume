import { z } from 'zod'

// What the server accepts from the browser. Anything else is refused.
export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(120),
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    .max(128, 'That password is too long.'),
})

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(120),
  password: z.string().min(1, 'Please enter your password.').max(128),
})

export const roleSchema = z.object({
  role: z.enum(['customer', 'admin']),
})