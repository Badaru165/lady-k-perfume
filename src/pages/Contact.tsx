import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import FormField from '../components/checkout/FormField'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'
import { contact, phoneHref } from '../config/contact'
import { contactFieldOrder, validateContact } from '../utils/contactValidation'
import type { ContactErrors, ContactValues } from '../utils/contactValidation'

type Status = 'idle' | 'sending' | 'sent'

const emptyValues: ContactValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const linkStyle = 'underline underline-offset-4 hover:text-ink'

function Contact() {
  const [values, setValues] = useState<ContactValues>(emptyValues)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<Status>('idle')

  // Holds the "sending" timer so it can be cancelled if the page is left.
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => window.clearTimeout(timer.current)
  }, [])

  const setField = (key: keyof ContactValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }))

    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return

    const found = validateContact(values)
    setErrors(found)

    const firstKey = contactFieldOrder.find((key) => found[key])
    if (firstKey) {
      document.getElementById(`contact-${firstKey}`)?.focus()
      return
    }

    setStatus('sending')

    // A short pause to feel real. In a real shop, this is where the message
    // would be sent to a server or an email service.
    timer.current = window.setTimeout(() => setStatus('sent'), 1000)
  }

  const sendAnother = () => {
    setValues(emptyValues)
    setErrors({})
    setStatus('idle')
  }

  const firstName = values.name.trim().split(' ')[0]

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container>
        <header className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
            Get in touch
          </p>
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">Contact us</h1>
          <p className="mt-6 leading-relaxed text-ink/80">
            Questions about a fragrance, an order or a gift? Send us a message
            and we'll be happy to help.
          </p>
        </header>

        <div className="mt-16 grid gap-16 lg:grid-cols-[22rem_1fr] lg:gap-24">
          {/* Shop details */}
          <div>
            <h2 className="font-display text-2xl">Our details</h2>

            <dl className="mt-8 space-y-6 text-sm text-ink/80">
              <div>
                <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
                  Email
                </dt>
                <dd className="mt-2">
                  <a href={`mailto:${contact.email}`} className={linkStyle}>
                    {contact.email}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
                  Phone
                </dt>
                <dd className="mt-2">
                  <a href={phoneHref(contact.phone)} className={linkStyle}>
                    {contact.phone}
                  </a>
                </dd>
              </div>

              {contact.whatsapp && (
                <div>
                  <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
                    WhatsApp
                  </dt>
                  <dd className="mt-2">
                    <a
                      href={`https://wa.me/${contact.whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className={linkStyle}
                    >
                      Chat with us
                    </a>
                  </dd>
                </div>
              )}

              <div>
                <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
                  Address
                </dt>
                <dd className="mt-2">
                  <address className="not-italic leading-relaxed">
                    {contact.address.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                </dd>
              </div>

              <div>
                <dt className="text-xs uppercase tracking-[0.3em] text-ink/60">
                  Opening hours
                </dt>
                <dd className="mt-2 leading-relaxed">
                  {contact.hours.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          {/* The form, or the thank-you message after sending */}
          <div>
            {status === 'sent' ? (
              <div role="status" className="bg-ivory p-8 lg:p-12">
                <h2 className="font-display text-3xl">
                  Thank you{firstName ? `, ${firstName}` : ''}
                </h2>
                <p className="mt-4 max-w-md leading-relaxed text-ink/80">
                  Your message is ready to go. (Demo: nothing was actually sent
                  yet. A real version sends it to the shop's inbox.)
                </p>
                <Button
                  variant="outline-dark"
                  onClick={sendAnother}
                  className="mt-8"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h2 className="font-display text-2xl">Send a message</h2>
                <p className="mt-2 text-sm text-ink/70">
                  All fields are required.
                </p>

                <div className="mt-8 grid gap-x-8 sm:grid-cols-2">
                  <FormField
                    id="contact-name"
                    label="Your name"
                    value={values.name}
                    onChange={(value) => setField('name', value)}
                    error={errors.name}
                    autoComplete="name"
                  />
                  <FormField
                    id="contact-email"
                    label="Email"
                    type="email"
                    value={values.email}
                    onChange={(value) => setField('email', value)}
                    error={errors.email}
                    autoComplete="email"
                  />
                  <div className="sm:col-span-2">
                    <FormField
                      id="contact-subject"
                      label="Subject"
                      value={values.subject}
                      onChange={(value) => setField('subject', value)}
                      error={errors.subject}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <FormField
                      id="contact-message"
                      label="Message"
                      multiline
                      rows={6}
                      value={values.message}
                      onChange={(value) => setField('message', value)}
                      error={errors.message}
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <Button
                    type="submit"
                    variant="dark"
                    disabled={status === 'sending'}
                    className="w-full sm:w-auto sm:min-w-56 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {status === 'sending' ? 'Sending...' : 'Send message'}
                  </Button>

                  <p role="status" className="mt-4 min-h-6 text-sm text-ink/70">
                    {status === 'sending' && 'Please wait, sending your message.'}
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}

export default Contact