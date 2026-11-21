// The shop's currency. Change these two values to change every price on the site.
const CURRENCY = 'NGN'
const LOCALE = 'en-NG'

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}