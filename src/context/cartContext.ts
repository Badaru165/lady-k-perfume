import { createContext } from 'react'
import type { CartItem } from '../types'

export type CartContextValue = {
  items: CartItem[]
  count: number // total number of bottles, for the navbar badge
  subtotal: number
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  removeItem: (productId: string, size: string) => void
  setQuantity: (productId: string, size: string, quantity: number) => void
  clearCart: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)