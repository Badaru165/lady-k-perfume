import { useCallback, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { CartItem } from '../types'
import { CartContext } from './cartContext'
import type { CartContextValue } from './cartContext'
import { cartReducer, MAX_QUANTITY } from './cartReducer'

const STORAGE_KEY = 'ladyk-cart'

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>

  return (
    typeof item.productId === 'string' &&
    typeof item.name === 'string' &&
    typeof item.size === 'string' &&
    typeof item.price === 'number' &&
    typeof item.quantity === 'number' &&
    item.quantity >= 1 &&
    item.quantity <= MAX_QUANTITY
  )
}

// Reads the saved cart. If anything is missing or broken, start with an empty cart.
function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : []
  } catch {
    return []
  }
}

type CartProviderProps = {
  children: ReactNode
}

function CartProvider({ children }: CartProviderProps) {
  const [items, dispatch] = useReducer(cartReducer, [], loadCart)

  // Save the cart every time it changes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage can be full or blocked (for example in private mode).
      // The cart still works for this visit, it just won't be remembered.
    }
  }, [items])

  const addItem = useCallback<CartContextValue['addItem']>(
    (item, quantity = 1) => dispatch({ type: 'add', item, quantity }),
    [],
  )
  const removeItem = useCallback<CartContextValue['removeItem']>(
    (productId, size) => dispatch({ type: 'remove', productId, size }),
    [],
  )
  const setQuantity = useCallback<CartContextValue['setQuantity']>(
    (productId, size, quantity) =>
      dispatch({ type: 'setQuantity', productId, size, quantity }),
    [],
  )
  const clearCart = useCallback(() => dispatch({ type: 'clear' }), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((total, line) => total + line.quantity, 0),
      subtotal: items.reduce((total, line) => total + line.price * line.quantity, 0),
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    }),
    [items, addItem, removeItem, setQuantity, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider