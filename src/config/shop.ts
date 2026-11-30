export const SHIPPING_FEE_WITHIN_BENIN = 4000
export const SHIPPING_FEE_OUTSIDE_BENIN = 7000
export const FREE_SHIPPING_THRESHOLD = 100000

export function calculateShipping(
  subtotal: number,
  city = '',
): number {
  if (subtotal <= 0) return 0

  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0

  const isWithinBenin = city.trim().toLowerCase() === 'benin city'

  return isWithinBenin
    ? SHIPPING_FEE_WITHIN_BENIN
    : SHIPPING_FEE_OUTSIDE_BENIN
}

export function getTotals(subtotal: number, city = '') {
  const shipping = calculateShipping(subtotal, city)
  return { shipping, total: subtotal + shipping }
}