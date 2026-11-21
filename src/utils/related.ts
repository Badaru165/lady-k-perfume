import type { Product } from '../types'

// Picks perfumes to suggest under a product: first the ones that share a
// category with it, then others, until we have enough.
export function getRelatedProducts(
  product: Product,
  all: Product[],
  limit = 4,
): Product[] {
  const others = all.filter((item) => item.id !== product.id)

  const sharesCategory = (item: Product) =>
    item.categories.some((category) => product.categories.includes(category))

  const similar = others.filter(sharesCategory)
  const rest = others.filter((item) => !sharesCategory(item))

  return [...similar, ...rest].slice(0, limit)
}