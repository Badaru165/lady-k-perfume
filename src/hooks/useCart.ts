import { useContext } from 'react'
import { CartContext } from '../context/cartContext'

// Any component can call useCart() to read the cart or change it.
export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside <CartProvider>')
  }

  return context
}