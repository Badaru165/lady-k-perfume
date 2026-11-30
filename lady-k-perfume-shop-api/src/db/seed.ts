import { execute, initDatabase, one, pool, withTransaction } from './database'
import { seedProducts } from './seedData'

const reset = process.argv.includes('--reset')

await initDatabase()

if (reset) {
  // Deleting products also deletes their sizes (ON DELETE CASCADE).
  await execute('DELETE FROM products')
  console.log('Removed the existing products.')
}

const existing = await one<{ count: number }>('SELECT COUNT(*) AS count FROM products')

if ((existing?.count ?? 0) > 0) {
  console.log('The database already has products. Nothing to do.')
  console.log('(Run "npm run seed:reset" to replace them with the starting products.)')
} else {
  await withTransaction(async (client) => {
    for (const product of seedProducts) {
      await execute(
        `INSERT INTO products
           (id, name, brand, gender, description, categories, notes,
            featured, is_new, popular, in_stock)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          product.id,
          product.name,
          product.brand.trim() || null,
          product.gender,
          product.description,
          JSON.stringify(product.categories),
          JSON.stringify(product.notes),
          product.featured,
          product.isNew,
          product.popular,
          product.inStock,
        ],
        client,
      )

      for (const size of product.sizes) {
        await execute(
          'INSERT INTO product_sizes (product_id, label, price) VALUES ($1, $2, $3)',
          [product.id, size.label, size.price],
          client,
        )
      }
    }
  })

  console.log(`Added ${seedProducts.length} products.`)
}

// Close the connections, otherwise this script never ends.
await pool.end()