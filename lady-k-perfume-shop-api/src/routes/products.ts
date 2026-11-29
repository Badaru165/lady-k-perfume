import { Router } from 'express'
import { getProductById, listProducts } from '../products/repository'
import { asyncHandler } from '../utils/asyncHandler'
import { param } from '../utils/params'

export const productsRouter = Router()

// GET /api/products: every product
productsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await listProducts())
  }),
)

// GET /api/products/:id: one product
productsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await getProductById(param(req.params.id))

    if (!product) {
      res.status(404).json({ error: 'Product not found.' })
      return
    }

    res.json(product)
  }),
)