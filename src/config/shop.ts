// PLACEHOLDER numbers, in naira. Change them to your sister's real shipping rules.
export const SHIPPING_FEE = 5000
export const FREE_SHIPPING_THRESHOLD = 300000

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}

export function getTotals(subtotal: number) {
  const shipping = calculateShipping(subtotal)
  return { shipping, total: subtotal + shipping }
}