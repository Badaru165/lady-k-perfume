import type { Product } from '../types'
import type { ProductInput } from '../types/productInput'
import { api } from '../lib/api'
import { findProductImage } from './productImages'

// The current list. Pages read it when they are drawn. It starts empty and is
// filled from the server before the first page appears (see main.tsx).
export let products: Product[] = []

// Photos in the src/assets folder are matched by the product's name.
// A photo uploaded by the admin comes with the product from the server.
function withImages(list: Product[]): Product[] {
  return list.map((product) => ({
    ...product,
    image: product.image ?? findProductImage(product.name),
  }))
}

// Asks the server for the products. Returns false if it could not be reached.
export async function loadProducts(): Promise<boolean> {
  try {
    products = withImages(await api<Product[]>('/products'))
    return true
  } catch {
    return false
  }
}

export function getProduct(id: string | undefined): Product | undefined {
  return products.find((product) => product.id === id)
}

// The server only accepts uploaded photos (data: addresses), never a file path.
function toBody(input: ProductInput) {
  const { image, ...rest } = input
  return image && image.startsWith('data:') ? { ...rest, image } : rest
}

export async function addProduct(input: ProductInput): Promise<Product> {
  const { product } = await api<{ product: Product }>('/admin/products', {
    method: 'POST',
    body: toBody(input),
  })

  await loadProducts()
  return product
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product> {
  const { product } = await api<{ product: Product }>(
    `/admin/products/${encodeURIComponent(id)}`,
    { method: 'PUT', body: toBody(input) },
  )

  await loadProducts()
  return product
}

export async function deleteProduct(id: string): Promise<void> {
  await api(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
  await loadProducts()
}

export async function setProductStock(id: string, inStock: boolean): Promise<void> {
  await api(`/admin/products/${encodeURIComponent(id)}/stock`, {
    method: 'PATCH',
    body: { inStock },
  })

  await loadProducts()
}