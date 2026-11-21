export type CategorySlug =
  | 'womens'
  | 'mens'
  | 'unisex'
  | 'luxury'
  | 'body-sprays'
  | 'perfume-oils'

export type ProductSize = {
  label: string // for example '50 ml'
  price: number
}

export type ProductNotes = {
  top: string[]
  heart: string[]
  base: string[]
}

export type Product = {
  id: string
  name: string
  price: number // the starting price: the price of the smallest size
  categories: CategorySlug[]
  image?: string
  featured: boolean
  isNew: boolean
  popular: boolean
  description: string
  sizes: ProductSize[]
  notes: ProductNotes
  inStock: boolean
}

export type CartItem = {
  productId: string
  name: string
  size: string
  price: number
  image?: string
  quantity: number
}