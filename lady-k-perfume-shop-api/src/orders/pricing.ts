// PLACEHOLDER numbers, in naira. They must match the frontend's src/config/shop.ts,
// and be changed to your sister's real shipping rules.
export const SHIPPING_FEE = 5000
export const FREE_SHIPPING_THRESHOLD = 300000

// The most of one size that can be ordered at once.
export const MAX_QUANTITY = 10

export function getTotals(subtotal: number) {
  const shipping =
    subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE

  return { shipping, total: subtotal + shipping }
}