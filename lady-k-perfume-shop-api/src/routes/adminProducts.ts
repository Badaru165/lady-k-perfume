import { Router } from 'express'
import { requireAdmin } from '../auth/middleware'
import {
  createProduct,
  deleteProduct,
  getProductById,
  setProductStock,
  updateProduct,
} from '../products/repository'
import { productSchema, stockSchema } from '../products/schemas'
import { asyncHandler } from '../utils/asyncHandler'
import { param } from '../utils/params'
import { validationError } from '../utils/validation'

export const adminProductsRouter = Router()

// Everything here is for admins only. The server checks it every time.
adminProductsRouter.use(requireAdmin)

// 23505 = PostgreSQL's "unique violation".
const isDuplicateName = (error: unknown) =>
  (error as { code?: string }).code === '23505'

const duplicateName = {
  error: 'A product with this name already exists.',
  fields: { name: 'A product with this name already exists.' },
}

// POST /api/admin/products: add a product
adminProductsRouter.post(
  '/products',
  asyncHandler(async (req, res) => {
    const parsed = productSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    try {
      res.status(201).json({ product: await createProduct(parsed.data) })
    } catch (error) {
      if (isDuplicateName(error)) {
        res.status(409).json(duplicateName)
        return
      }

      throw error
    }
  }),
)

// PUT /api/admin/products/:id: replace a product's details
adminProductsRouter.put(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const parsed = productSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    try {
      const product = await updateProduct(param(req.params.id), parsed.data)

      if (!product) {
        res.status(404).json({ error: 'Product not found.' })
        return
      }

      res.json({ product })
    } catch (error) {
      if (isDuplicateName(error)) {
        res.status(409).json(duplicateName)
        return
      }

      throw error
    }
  }),
)

// PATCH /api/admin/products/:id/stock   body: { "inStock": false }
adminProductsRouter.patch(
  '/products/:id/stock',
  asyncHandler(async (req, res) => {
    const parsed = stockSchema.safeParse(req.body)

    if (!parsed.success) {
      res.status(400).json(validationError(parsed.error))
      return
    }

    const id = param(req.params.id)

    if (!(await setProductStock(id, parsed.data.inStock))) {
      res.status(404).json({ error: 'Product not found.' })
      return
    }

    res.json({ product: await getProductById(id) })
  }),
)

// DELETE /api/admin/products/:id
adminProductsRouter.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    if (!(await deleteProduct(param(req.params.id)))) {
      res.status(404).json({ error: 'Product not found.' })
      return
    }

    res.status(204).end()
  }),
)