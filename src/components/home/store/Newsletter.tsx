import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import Button from '../../ui/Button'
import Container from '../../ui/Container'
import SectionTitle from '../../ui/SectionTitle'

type Status = 'idle' | 'error' | 'success'

function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value)
    if (status !== 'idle') setStatus('idle')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const looksValid = /^\S+@\S+\.\S+$/.test(email)

    if (!looksValid) {
      setStatus('error')
      return
    }

    setStatus('success')
    setEmail('')
  }

  return (
    <section className="bg-champagne py-24 lg:py-32">
      <Container className="text-center">
        <SectionTitle
          align="center"
          eyebrow="The inner circle"
          title="Be the first to know"
        />
        <p className="mx-auto mt-6 max-w-md text-ink/80">
          New arrivals and private offers, delivered quietly to your inbox.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-10 flex max-w-lg flex-col gap-4 sm:flex-row"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={handleChange}
            placeholder="Your email address"
            className="flex-1 border-b border-ink/40 bg-transparent px-1 py-3 text-ink placeholder:text-ink/50 focus:border-ink focus:outline-none"
          />
          <Button type="submit" variant="dark">
            Subscribe
          </Button>
        </form>

        <p role="status" className="mt-6 min-h-6 text-sm text-ink/80">
          {status === 'error' && 'Please enter a valid email address.'}
          {status === 'success' &&
            'Thank you. (Frontend demo only: nothing was sent or saved.)'}
        </p>
      </Container>
    </section>
  )
}

export default Newsletter