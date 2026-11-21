import type { CustomerDetails } from '../types/order'

export type FormErrors = Partial<Record<keyof CustomerDetails, string>>

// The order the fields appear in on the page. Used to focus the first mistake.
export const fieldOrder: (keyof CustomerDetails)[] = [
  'fullName',
  'email',
  'phone',
  'address',
  'city',
  'state',
  'country',
]

const emailPattern = /^\S+@\S+\.\S+$/

export function validateCustomer(values: CustomerDetails): FormErrors {
  const errors: FormErrors = {}

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.'
  }

  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  // Allow spaces, brackets, plus signs and dashes, then expect 7 to 15 digits.
  const digits = values.phone.replace(/[\s()+-]/g, '')
  if (!/^\d{7,15}$/.test(digits)) {
    errors.phone = 'Please enter a valid phone number.'
  }

  if (values.address.trim().length < 5) {
    errors.address = 'Please enter your delivery address.'
  }

  if (values.city.trim().length < 2) {
    errors.city = 'Please enter your city.'
  }

  if (values.state.trim().length < 2) {
    errors.state = 'Please enter your state or region.'
  }

  if (values.country.trim().length < 2) {
    errors.country = 'Please enter your country.'
  }

  return errors
}