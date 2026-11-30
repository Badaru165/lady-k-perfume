import type { CategorySlug, Product, ProductGender } from '../types'
import type { ProductInput } from '../types/productInput'

export type SizeFormValue = {
  label: string
  price: string // typed as text, converted to a number on save
}

// What the form holds while the admin is typing.
export type ProductFormValues = {
  name: string
  brand: string
  gender: ProductGender
  description: string
  categories: CategorySlug[]
  sizes: SizeFormValue[]
  top: string // notes typed as text, separated by commas
  heart: string
  base: string
  featured: boolean
  isNew: boolean
  popular: boolean
  inStock: boolean
  image: string | undefined
}

export type ProductFormErrors = Partial<
  Record<
    'name' | 'description' | 'categories' | 'sizes' | 'top' | 'heart' | 'base',
    string
  >
>

export const MAX_SIZES = 4

export function createEmptyValues(): ProductFormValues {
  return {
    name: '',
    brand: '',
    gender: 'Unisex',
    description: '',
    categories: [],
    sizes: [{ label: '', price: '' }],
    top: '',
    heart: '',
    base: '',
    featured: false,
    isNew: true,
    popular: false,
    inStock: true,
    image: undefined,
  }
}

export function valuesFromProduct(product: Product): ProductFormValues {
  return {
    name: product.name,
    brand: product.brand,
    gender: product.gender,
    description: product.description,
    categories: [...product.categories],
    sizes: product.sizes.map((size) => ({
      label: size.label,
      price: String(size.price),
    })),
    top: product.notes.top.join(', '),
    heart: product.notes.heart.join(', '),
    base: product.notes.base.join(', '),
    featured: product.featured,
    isNew: product.isNew,
    popular: product.popular,
    inStock: product.inStock,
    image: product.image,
  }
}

// 'Rose, Jasmine ,' -> ['Rose', 'Jasmine']
function splitNotes(text: string): string[] {
  return text
    .split(',')
    .map((note) => note.trim())
    .filter(Boolean)
}

// '130,000' -> 130000. Returns null for anything that is not a whole number above zero.
function parsePrice(text: string): number | null {
  const number = Number(text.replace(/[,\s₦]/g, ''))
  return Number.isInteger(number) && number > 0 ? number : null
}

export function validateProductValues(
  values: ProductFormValues,
  otherNames: string[],
): ProductFormErrors {
  const errors: ProductFormErrors = {}

  const name = values.name.trim()
  if (name.length < 2) {
    errors.name = 'Please enter the perfume name.'
  } else if (name.length > 60) {
    errors.name = 'Keep the name under 60 characters.'
  } else if (
    otherNames.some((other) => other.trim().toLowerCase() === name.toLowerCase())
  ) {
    errors.name = 'A product with this name already exists.'
  }

  if (values.description.trim().length < 20) {
    errors.description = 'Please write a description of at least 20 characters.'
  }

  if (values.categories.length === 0) {
    errors.categories = 'Choose at least one category.'
  }

  // Sizes. A cart line is identified by product AND size name, so size names
  // must be different from each other.
  const seen = new Set<string>()
  for (const size of values.sizes) {
    const label = size.label.trim().toLowerCase()

    if (!label) {
      errors.sizes = 'Every size needs a name, like 50 ml.'
      break
    }

    if (parsePrice(size.price) === null) {
      errors.sizes = 'Every size needs a price in whole naira, like 130000.'
      break
    }

    if (seen.has(label)) {
      errors.sizes = 'Two sizes have the same name.'
      break
    }

    seen.add(label)
  }

  for (const key of ['top', 'heart', 'base'] as const) {
    const notes = splitNotes(values[key])

    if (notes.length === 0) {
      errors[key] = 'Add at least one note, separated by commas.'
    } else if (notes.length > 6) {
      errors[key] = 'Use six notes or fewer.'
    }
  }

  return errors
}

// Turns the (already checked) form values into a product.
export function toProductInput(values: ProductFormValues): ProductInput {
  return {
    name: values.name.trim(),
    brand: values.brand.trim(),
    gender: values.gender,
    description: values.description.trim(),
    categories: values.categories,
    sizes: values.sizes.map((size) => ({
      label: size.label.trim(),
      price: parsePrice(size.price) ?? 0,
    })),
    notes: {
      top: splitNotes(values.top),
      heart: splitNotes(values.heart),
      base: splitNotes(values.base),
    },
    featured: values.featured,
    isNew: values.isNew,
    popular: values.popular,
    inStock: values.inStock,
    image: values.image,
  }
}