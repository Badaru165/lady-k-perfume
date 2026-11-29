import { randomBytes } from 'node:crypto'
import { execute, many, one, withTransaction } from '../db/database'
import type { Executor } from '../db/database'
import type { ProductInput } from './schemas'

type ProductRow = {
  id: string
  name: string
  description: string
  categories: string[]
  notes: { top: string[]; heart: string[]; base: string[] }
  featured: boolean
  is_new: boolean
  popular: boolean
  in_stock: boolean
  image: string | null
}

type SizeRow = { product_id: string; label: string; price: number }

// A database row -> the same shape the frontend's Product type uses.
function toProduct(row: ProductRow, sizes: SizeRow[]) {
  const ownSizes = sizes
    .filter((size) => size.product_id === row.id)
    .map((size) => ({ label: size.label, price: size.price }))

  return {
    id: row.id,
    name: row.name,
    price: ownSizes.length > 0 ? Math.min(...ownSizes.map((size) => size.price)) : 0,
    categories: row.categories, // JSONB comes back already parsed
    image: row.image ?? undefined,
    featured: row.featured,
    isNew: row.is_new,
    popular: row.popular,
    description: row.description,
    sizes: ownSizes,
    notes: row.notes,
    inStock: row.in_stock,
  }
}

export type ProductDto = ReturnType<typeof toProduct>

export async function listProducts(): Promise<ProductDto[]> {
  const rows = await many<ProductRow>('SELECT * FROM products ORDER BY sort_order')
  const sizes = await many<SizeRow>(
    'SELECT product_id, label, price FROM product_sizes ORDER BY id',
  )

  return rows.map((row) => toProduct(row, sizes))
}

export async function getProductById(id: string): Promise<ProductDto | undefined> {
  const row = await one<ProductRow>('SELECT * FROM products WHERE id = $1', [id])
  if (!row) return undefined

  const sizes = await many<SizeRow>(
    'SELECT product_id, label, price FROM product_sizes WHERE product_id = $1 ORDER BY id',
    [id],
  )

  return toProduct(row, sizes)
}

async function insertSizes(
  client: Executor,
  productId: string,
  sizes: ProductInput['sizes'],
) {
  for (const size of sizes) {
    await execute(
      'INSERT INTO product_sizes (product_id, label, price) VALUES ($1, $2, $3)',
      [productId, size.label, size.price],
      client,
    )
  }
}

// Saves a product and its sizes together (all or nothing).
export async function createProduct(input: ProductInput): Promise<ProductDto> {
  const id = `p-${Date.now().toString(36)}${randomBytes(2).toString('hex')}`

  await withTransaction(async (client) => {
    await execute(
      `INSERT INTO products
         (id, name, description, categories, notes, featured, is_new, popular, in_stock, image)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id,
        input.name,
        input.description,
        JSON.stringify(input.categories),
        JSON.stringify(input.notes),
        input.featured,
        input.isNew,
        input.popular,
        input.inStock,
        input.image ?? null,
      ],
      client,
    )

    await insertSizes(client, id, input.sizes)
  })

  const created = await getProductById(id)
  if (!created) throw new Error('The product was saved but could not be read back.')

  return created
}

// Replaces a product's details and sizes. Returns undefined if it doesn't exist.
export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<ProductDto | undefined> {
  if (!(await getProductById(id))) return undefined

  await withTransaction(async (client) => {
    await execute(
      `UPDATE products
       SET name = $2, description = $3, categories = $4, notes = $5,
           featured = $6, is_new = $7, popular = $8, in_stock = $9, image = $10
       WHERE id = $1`,
      [
        id,
        input.name,
        input.description,
        JSON.stringify(input.categories),
        JSON.stringify(input.notes),
        input.featured,
        input.isNew,
        input.popular,
        input.inStock,
        input.image ?? null,
      ],
      client,
    )

    await execute('DELETE FROM product_sizes WHERE product_id = $1', [id], client)
    await insertSizes(client, id, input.sizes)
  })

  return getProductById(id)
}

export async function setProductStock(id: string, inStock: boolean): Promise<boolean> {
  return (
    (await execute('UPDATE products SET in_stock = $1 WHERE id = $2', [inStock, id])) > 0
  )
}

// Old orders keep working: they store a copy of the name and price.
export async function deleteProduct(id: string): Promise<boolean> {
  return (await execute('DELETE FROM products WHERE id = $1', [id])) > 0
}