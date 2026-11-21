export type ContactValues = {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>

// The order the fields appear on the page. Used to focus the first mistake.
export const contactFieldOrder: (keyof ContactValues)[] = [
  'name',
  'email',
  'subject',
  'message',
]

const emailPattern = /^\S+@\S+\.\S+$/

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name.'
  }

  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (values.subject.trim().length < 3) {
    errors.subject = 'Please add a short subject.'
  }

  if (values.message.trim().length < 10) {
    errors.message = 'Please write a little more (at least 10 characters).'
  }

  return errors
}