import { initDatabase, many, one, pool } from '../db/database'
import { listProducts } from '../products/repository'

try {
  const where = await one<{ current_database: string }>('SELECT current_database()')
  console.log('Connected to database:', where?.current_database)

  await initDatabase()

  const tables = await many<{ table_name: string }>(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
  )
  console.log('Tables:', tables.map((table) => table.table_name).join(', ') || '(none)')

  const columns = await many<{ column_name: string }>(
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'products' ORDER BY ordinal_position",
  )
  console.log('Columns of products:', columns.map((column) => column.column_name).join(', '))

  const count = await one<{ count: number }>('SELECT COUNT(*) AS count FROM products')
  console.log('Products in the database:', count?.count)

  const list = await listProducts()
  console.log('listProducts() returned', list.length, 'products')
  console.log('First product:', list[0]?.name ?? '(none)')
} catch (error) {
  console.log('\nPROBLEM:', error instanceof Error ? error.message : error)
} finally {
  await pool.end()
}