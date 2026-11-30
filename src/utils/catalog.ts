import { categories } from '../data/categories'
import type { Product } from '../types'

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name'

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
]

// The address can contain anything, so check that a sort value is one we know.
export function isSortKey(value: string | null): value is SortKey {
  return sortOptions.some((option) => option.value === value)
}

// One lowercase string with everything a visitor might search for.
export function searchText(product: Product): string {
  const categoryLabels = product.categories.map(
    (slug) => categories.find((category) => category.slug === slug)?.label ?? slug,
  )

  return [
    product.name,
    product.brand,
    product.gender,
    product.description,
    ...product.notes.top,
    ...product.notes.heart,
    ...product.notes.base,
    ...categoryLabels,
  ]
    .join(' ')
    .toLowerCase()
}

// Returns a new, sorted list. The original list is never changed.
export function sortProducts(items: Product[], sort: SortKey): Product[] {
  const list = [...items]

  // Gets the lowest price available for a product.
  const getLowestPrice = (product: Product) =>
    Math.min(...product.sizes.map((size) => size.price))

  switch (sort) {
    case 'newest':
      return list.sort((a, b) => Number(b.isNew) - Number(a.isNew))

    case 'price-asc':
      return list.sort((a, b) => getLowestPrice(a) - getLowestPrice(b))

    case 'price-desc':
      return list.sort((a, b) => getLowestPrice(b) - getLowestPrice(a))

    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name))

    default:
      return list
  }
}