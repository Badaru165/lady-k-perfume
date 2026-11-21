import type { Product } from '../types'
import type { ProductInput } from '../types/productInput'
import { findProductImage } from './productImages'

const STORAGE_KEY = 'ladyk-products'

// The starting products. Once the admin changes anything in the dashboard,
// the saved list in the browser is used instead. Prices are in naira (NGN).
const seedProducts: Product[] = [
  {
    id: '1',
    name: 'Velvet Rose',
    price: 130000,
    categories: ['womens'],
    featured: true,
    isNew: false,
    popular: true,
    description:
      'A soft, romantic floral built around deep rose petals and a warm vanilla finish. Made for evenings that deserve to be remembered.',
    sizes: [
      { label: '50 ml', price: 130000 },
      { label: '100 ml', price: 205000 },
    ],
    notes: {
      top: ['Bergamot', 'Pink Pepper'],
      heart: ['Rose', 'Jasmine'],
      base: ['Vanilla', 'Musk'],
    },
    inStock: true,
  },
  {
    id: '2',
    name: 'Amber Noir',
    price: 180000,
    categories: ['mens', 'luxury'],
    featured: true,
    isNew: false,
    popular: false,
    description:
      'A dark, confident amber with smoky woods and a trace of leather. Strong presence, slow to fade.',
    sizes: [
      { label: '50 ml', price: 180000 },
      { label: '100 ml', price: 285000 },
    ],
    notes: {
      top: ['Cardamom', 'Black Pepper'],
      heart: ['Leather', 'Cedar'],
      base: ['Amber', 'Patchouli'],
    },
    inStock: true,
  },
  {
    id: '3',
    name: 'Golden Jasmine',
    price: 145000,
    categories: ['womens'],
    featured: true,
    isNew: false,
    popular: true,
    description:
      'Sun-warmed jasmine wrapped in honeyed amber. Bright at first, then soft and glowing on the skin.',
    sizes: [
      { label: '50 ml', price: 145000 },
      { label: '100 ml', price: 225000 },
    ],
    notes: {
      top: ['Mandarin', 'Peach'],
      heart: ['Jasmine', 'Orange Blossom'],
      base: ['Honey', 'Sandalwood'],
    },
    inStock: true,
  },
  {
    id: '4',
    name: 'Midnight Oud',
    price: 225000,
    categories: ['unisex', 'luxury'],
    featured: true,
    isNew: false,
    popular: false,
    description:
      'Rich oud and resin with a whisper of spice. A deep, mysterious scent for anyone who likes to be remembered.',
    sizes: [
      { label: '50 ml', price: 225000 },
      { label: '100 ml', price: 360000 },
    ],
    notes: {
      top: ['Saffron', 'Cinnamon'],
      heart: ['Oud', 'Rose'],
      base: ['Amber', 'Incense'],
    },
    inStock: true,
  },
  {
    id: '5',
    name: 'Vanilla Silk',
    price: 105000,
    categories: ['womens', 'body-sprays'],
    featured: false,
    isNew: true,
    popular: false,
    description:
      'A light, creamy body spray that feels like silk on the skin. Sweet, gentle and easy to wear every day.',
    sizes: [
      { label: '100 ml', price: 105000 },
      { label: '250 ml', price: 165000 },
    ],
    notes: {
      top: ['Pear', 'Pink Pepper'],
      heart: ['Orchid', 'Jasmine'],
      base: ['Vanilla', 'Musk'],
    },
    inStock: true,
  },
  {
    id: '6',
    name: 'Citrus Dawn',
    price: 90000,
    categories: ['unisex', 'body-sprays'],
    featured: false,
    isNew: true,
    popular: true,
    description:
      'A fresh morning splash of citrus and green leaves. Clean, bright and made for warm days.',
    sizes: [
      { label: '100 ml', price: 90000 },
      { label: '250 ml', price: 145000 },
    ],
    notes: {
      top: ['Lemon', 'Grapefruit'],
      heart: ['Neroli', 'Green Tea'],
      base: ['White Musk', 'Cedar'],
    },
    inStock: true,
  },
  {
    id: '7',
    name: 'Pearl Musk',
    price: 70000,
    categories: ['unisex', 'perfume-oils'],
    featured: false,
    isNew: true,
    popular: true,
    description:
      'A soft, skin-close perfume oil. Clean white musk with a creamy glow, applied with a single touch.',
    sizes: [
      { label: '10 ml', price: 70000 },
      { label: '30 ml', price: 105000 },
    ],
    notes: {
      top: ['Pear', 'Bergamot'],
      heart: ['Lily', 'Freesia'],
      base: ['White Musk', 'Amber'],
    },
    inStock: true,
  },
  {
    id: '8',
    name: 'Royal Saffron',
    price: 270000,
    categories: ['luxury'],
    featured: false,
    isNew: true,
    popular: false,
    description:
      'Our most exclusive blend: precious saffron, rose and aged woods. A fragrance made to feel like a ceremony.',
    sizes: [
      { label: '50 ml', price: 270000 },
      { label: '100 ml', price: 435000 },
    ],
    notes: {
      top: ['Saffron', 'Bergamot'],
      heart: ['Rose', 'Oud'],
      base: ['Amber', 'Vanilla', 'Sandalwood'],
    },
    inStock: true,
  },
]

// ---------- Reading the saved list ----------

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isSize(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false
  const size = value as Record<string, unknown>
  return typeof size.label === 'string' && typeof size.price === 'number'
}

function isNotes(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false
  const notes = value as Record<string, unknown>
  return (
    isStringArray(notes.top) &&
    isStringArray(notes.heart) &&
    isStringArray(notes.base)
  )
}

// Saved data can be old or broken, so every product is checked before it is used.
function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false
  const product = value as Record<string, unknown>

  return (
    typeof product.id === 'string' &&
    typeof product.name === 'string' &&
    typeof product.price === 'number' &&
    typeof product.description === 'string' &&
    isStringArray(product.categories) &&
    Array.isArray(product.sizes) &&
    product.sizes.length > 0 &&
    product.sizes.every(isSize) &&
    isNotes(product.notes) &&
    typeof product.featured === 'boolean' &&
    typeof product.isNew === 'boolean' &&
    typeof product.popular === 'boolean' &&
    typeof product.inStock === 'boolean'
  )
}

// Returns the saved list, or null if nothing has been saved yet.
function loadSaved(): Product[] | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null

    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(isProduct) : null
  } catch {
    return null
  }
}

// Photos that came from the src/assets folder are found by the product's name.
// A photo the admin uploaded travels with the product instead.
function withImages(list: Product[]): Product[] {
  return list.map((product) => ({
    ...product,
    image: product.image ?? findProductImage(product.name),
  }))
}

// Only uploaded photos (data: addresses) are saved. Photos from the assets
// folder change every time the site is built, so they are never saved.
function toStorable(product: Product): Product {
  const { image, ...rest } = product
  return image && image.startsWith('data:') ? { ...rest, image } : rest
}

// ---------- The current list ----------

// Every page imports this. It is replaced with a fresh list whenever a
// product is added, changed or deleted, and pages read the newest one each
// time they are shown.
export let products: Product[] = withImages(loadSaved() ?? seedProducts)

function commit(list: Product[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.map(toStorable)))
  } catch {
    return false // storage is full or blocked
  }

  products = withImages(list)
  return true
}

function createProductId(): string {
  return `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
}

function lowestPrice(sizes: Product['sizes']): number {
  return Math.min(...sizes.map((size) => size.price))
}

export function getProduct(id: string | undefined): Product | undefined {
  return products.find((product) => product.id === id)
}

export function addProduct(input: ProductInput): Product | null {
  const product: Product = {
    ...input,
    id: createProductId(),
    price: lowestPrice(input.sizes),
  }

  return commit([...products, product]) ? product : null
}

export function updateProduct(id: string, input: ProductInput): Product | null {
  const updated: Product = { ...input, id, price: lowestPrice(input.sizes) }

  const saved = commit(
    products.map((product) => (product.id === id ? updated : product)),
  )

  return saved ? updated : null
}

export function deleteProduct(id: string): boolean {
  return commit(products.filter((product) => product.id !== id))
}

export function setProductStock(id: string, inStock: boolean): boolean {
  return commit(
    products.map((product) =>
      product.id === id ? { ...product, inStock } : product,
    ),
  )
}

// Goes back to the original eight products.
export function resetProducts(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do if storage is blocked.
  }

  products = withImages(seedProducts)
}