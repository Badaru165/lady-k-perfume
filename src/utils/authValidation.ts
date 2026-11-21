export type LoginValues = {
  email: string
  password: string
}

export type RegisterValues = {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export type LoginErrors = Partial<Record<keyof LoginValues, string>>
export type RegisterErrors = Partial<Record<keyof RegisterValues, string>>

// The order the fields appear on the page. Used to focus the first mistake.
export const loginFieldOrder: (keyof LoginValues)[] = ['email', 'password']
export const registerFieldOrder: (keyof RegisterValues)[] = [
  'name',
  'email',
  'password',
  'confirmPassword',
]

const emailPattern = /^\S+@\S+\.\S+$/

export function validateLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {}

  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (values.password.length === 0) {
    errors.password = 'Please enter your password.'
  }

  return errors
}

export function validateRegister(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name.'
  }

  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (values.password.length < 8) {
    errors.password = 'Use at least 8 characters.'
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'The two passwords do not match.'
  }

  return errors
}