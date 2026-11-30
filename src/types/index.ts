export type CategorySlug =
  | 'womens'
  | 'mens'
  | 'unisex'
  | 'luxury'
  | 'body-sprays'
  | 'perfume-oils'
  | 'body-mists'
  | 'air-fresheners'
  | 'candles'
  | 'diffusers'
  | 'deodorants'
  | 'roll-ons'
  | 'mini-perfumes'

  export type ProductGender = 'Women' | 'Men' | 'Unisex'

export type ProductBrand = string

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
  brand: ProductBrand
  gender: ProductGender
  description: string
  categories: CategorySlug[]
  sizes: ProductSize[]
  notes: ProductNotes
  featured: boolean
  isNew: boolean
  popular: boolean
  inStock: boolean
  image?: string
}
export type CartItem = {
  productId: string
  name: string
  size: string
  price: number
  image?: string
  quantity: number
}