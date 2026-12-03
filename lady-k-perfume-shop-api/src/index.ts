import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import helmet from 'helmet'
import { attachUser } from './auth/middleware'
import { deleteExpiredSessions } from './auth/sessions'
import { config } from './config'
import { initDatabase } from './db/database'
import { adminRouter } from './routes/admin'
import { adminCustomersRouter } from './routes/adminCustomers'
import { adminOrdersRouter } from './routes/adminOrders'
import { adminProductsRouter } from './routes/adminProducts'
import { authRouter } from './routes/auth'
import { ordersRouter } from './routes/orders'
import { productsRouter } from './routes/products'
import { pushRouter } from './routes/push'
// Connect to PostgreSQL and make sure the tables exist, BEFORE accepting requests.
await initDatabase()
const app = express()
// Behind a hosting service's proxy, this makes the visitor's real address visible.
app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(helmet())
// Allow requests from the deployed frontend and permit session cookies.
app.use(
  cors({
    origin: 'https://lady-k-perfume-shop.onrender.com',
    credentials: true,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(attachUser)
// The built website (put in the "public" folder when deployed).
const publicFolder = resolve(process.cwd(), 'public')
const hasWebsite = existsSync(resolve(publicFolder, 'index.html'))
if (!hasWebsite) {
  app.get('/', (_req, res) => {
    res.json({
      name: 'LADY K API',
      message: 'The server is running. Try /api/health or /api/products.',
    })
  })
}
// Health check.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})
// Application routes.
app.use('/api/auth', authRouter)
app.use('/api/products', productsRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/push', pushRouter)
// Admin routes.
app.use('/api/admin', adminRouter)
app.use('/api/admin', adminOrdersRouter)
app.use('/api/admin', adminProductsRouter)
app.use('/api/admin', adminCustomersRouter)
// Any other /api address.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' })
})
// Serve the website itself if one exists in this backend.
if (hasWebsite) {
  app.use(express.static(publicFolder))
  app.use((req, res, next) => {
    if (req.method !== 'GET') {
      next()
      return
    }
    res.sendFile(resolve(publicFolder, 'index.html'))
  })
}
// Error handler.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const status = (error as { status?: number }).status
  if (typeof status === 'number' && status >= 400 && status < 500) {
    res.status(status).json({ error: 'Bad request.' })
    return
  }
  console.error(error)
  res.status(500).json({ error: 'Something went wrong on the server.' })
})
// Remove expired sessions now and once every hour.
const cleanUp = () => {
  deleteExpiredSessions().catch((error: unknown) => {
    console.error('Could not remove old sessions:', error)
  })
}
cleanUp()
setInterval(cleanUp, 60 * 60 * 1000).unref()
app.listen(config.port, () => {
  console.log(`LADY K API running at http://localhost:${config.port}`)
})