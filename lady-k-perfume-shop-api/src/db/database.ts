import pg from 'pg'
import { config } from '../config'
// PostgreSQL sends big numbers (BIGINT, COUNT, SUM) as text. We want real numbers.
pg.types.setTypeParser(20, (value: string) => Number(value))
pg.types.setTypeParser(1700, (value: string) => Number(value))
if (!config.databaseUrl) {
  throw new Error('DATABASE_URL is missing. Add it to the .env file (see Part 20B).')
}
// A "pool" keeps a few connections open and shares them between requests.
export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined,
  max: 10,
})
pool.on('error', (error) => {
  console.error('Database connection problem:', error.message)
})
// Either the pool, or one connection that is inside a transaction.
export type Executor = pg.Pool | pg.PoolClient
// Many rows.
export async function many<T extends pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
  executor: Executor = pool,
): Promise<T[]> {
  const result = await (executor as pg.Pool).query<T>(text, params)
  return result.rows
}
// One row (or undefined if there isn't one).
export async function one<T extends pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
  executor: Executor = pool,
): Promise<T | undefined> {
  return (await many<T>(text, params, executor))[0]
}
// Changes data. Returns how many rows were affected.
export async function execute(
  text: string,
  params: unknown[] = [],
  executor: Executor = pool,
): Promise<number> {
  const result = await (executor as pg.Pool).query(text, params)
  return result.rowCount ?? 0
}
// Runs several steps as one unit: either all of them are saved, or none.
export async function withTransaction<T>(
  work: (client: pg.PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await work(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
// Creates the tables if they don't exist yet. Safe to run every time.
export async function initDatabase(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'customer'
                    CHECK (role IN ('customer', 'admin')),
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id         TEXT PRIMARY KEY,
      user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint        TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  p256dh          TEXT NOT NULL,
  auth            TEXT NOT NULL,
  expiration_time BIGINT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx
  ON push_subscriptions (user_id);
  
    CREATE TABLE IF NOT EXISTS products (
      id          TEXT PRIMARY KEY,
      sort_order  BIGINT GENERATED ALWAYS AS IDENTITY,
      name        TEXT NOT NULL UNIQUE,
      brand       TEXT,
      gender      TEXT NOT NULL DEFAULT 'Unisex'
                  CHECK (gender IN ('Women', 'Men', 'Unisex')),
      description TEXT NOT NULL,
      categories  JSONB NOT NULL,
      notes       JSONB NOT NULL,
      featured    BOOLEAN NOT NULL DEFAULT false,
      is_new      BOOLEAN NOT NULL DEFAULT false,
      popular     BOOLEAN NOT NULL DEFAULT false,
      in_stock    BOOLEAN NOT NULL DEFAULT true,
      image       TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    -- Safely add these columns to existing products tables too.
    ALTER TABLE products ADD COLUMN IF NOT EXISTS brand TEXT;
    ALTER TABLE products
      ADD COLUMN IF NOT EXISTS gender TEXT NOT NULL DEFAULT 'Unisex';
    CREATE TABLE IF NOT EXISTS product_sizes (
      id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      label      TEXT NOT NULL,
      price      BIGINT NOT NULL CHECK (price > 0),
      UNIQUE (product_id, label)
    );
    CREATE TABLE IF NOT EXISTS orders (
      id              TEXT PRIMARY KEY,
      user_id         TEXT REFERENCES users(id) ON DELETE SET NULL,
      customer_name   TEXT NOT NULL,
      email           TEXT NOT NULL,
      phone           TEXT NOT NULL,
      address         TEXT NOT NULL,
      city            TEXT NOT NULL,
      lga             TEXT NOT NULL DEFAULT '',
      state           TEXT NOT NULL,
      country         TEXT NOT NULL,
      notes           TEXT NOT NULL DEFAULT '',
      payment_method  TEXT NOT NULL,
      subtotal        BIGINT NOT NULL,
      shipping        BIGINT NOT NULL,
      total           BIGINT NOT NULL,
      status          TEXT NOT NULL DEFAULT 'placed'
                      CHECK (status IN ('placed', 'processing', 'shipped',
                                        'out-for-delivery', 'delivered', 'cancelled')),
      tracking_number TEXT,
      carrier         TEXT,
      created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    -- Safely add LGA to an existing orders table.
    ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS lga TEXT NOT NULL DEFAULT '';
    CREATE TABLE IF NOT EXISTS order_items (
      id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT,
      name       TEXT NOT NULL,
      size       TEXT NOT NULL,
      price      BIGINT NOT NULL,
      quantity   INTEGER NOT NULL CHECK (quantity > 0)
    );
    CREATE TABLE IF NOT EXISTS order_events (
      id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status     TEXT NOT NULL,
      note       TEXT NOT NULL,
      location   TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS orders_email_idx ON orders (email);
    CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id);
    CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);
    CREATE INDEX IF NOT EXISTS order_events_order_idx ON order_events (order_id);
    CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);
  `)
}