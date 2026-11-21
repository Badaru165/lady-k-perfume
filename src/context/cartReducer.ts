import type { CartItem } from '../types'

// The most of one product-in-one-size a customer can add.
export const MAX_QUANTITY = 10

export type CartAction =
  | { type: 'add'; item: Omit<CartItem, 'quantity'>; quantity: number }
  | { type: 'remove'; productId: string; size: string }
  | { type: 'setQuantity'; productId: string; size: string; quantity: number }
  | { type: 'clear' }

function sameLine(item: CartItem, productId: string, size: string) {
  return item.productId === productId && item.size === size
}

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      const { item, quantity } = action
      const existing = state.find((line) => sameLine(line, item.productId, item.size))

      // Already in the cart in this size: increase the quantity.
      if (existing) {
        return state.map((line) =>
          line === existing
            ? { ...line, quantity: Math.min(line.quantity + quantity, MAX_QUANTITY) }
            : line,
        )
      }

      // New line.
      return [...state, { ...item, quantity: Math.min(quantity, MAX_QUANTITY) }]
    }

    case 'remove':
      return state.filter((line) => !sameLine(line, action.productId, action.size))

    case 'setQuantity': {
      // Going below 1 removes the line.
      if (action.quantity < 1) {
        return state.filter((line) => !sameLine(line, action.productId, action.size))
      }

      return state.map((line) =>
        sameLine(line, action.productId, action.size)
          ? { ...line, quantity: Math.min(action.quantity, MAX_QUANTITY) }
          : line,
      )
    }

    case 'clear':
      return []
  }
}