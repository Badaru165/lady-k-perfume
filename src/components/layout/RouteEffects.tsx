import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getCategory } from '../../data/categories'
import { products } from '../../data/products'

const SITE_NAME = 'LADY K PERFUME SHOP'

const staticTitles: Record<string, string> = {
  '/': 'Luxury fragrances',
  '/shop': 'All fragrances',
  '/about': 'Our story',
  '/contact': 'Contact us',
  '/cart': 'Your cart',
  '/checkout': 'Checkout',
  '/login': 'Sign in',
  '/register': 'Create an account',
  '/account': 'My account',
  '/track': 'Track your order',
}

function getTitle(pathname: string): string {
  // Treat /shop/ the same as /shop.
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

  if (staticTitles[path]) return staticTitles[path]

  const parts = path.split('/').filter(Boolean)

  if (parts[0] === 'category' && parts[1]) {
    return getCategory(parts[1])?.title ?? 'Collection not found'
  }

  if (parts[0] === 'product' && parts[1]) {
    return products.find((product) => product.id === parts[1])?.name ?? 'Fragrance not found'
  }

  if (parts[0] === 'order') return 'Your order'

  if (parts[0] === 'admin') return 'Admin dashboard'

  return 'Page not found'
}

// Renders nothing. It only reacts to the page changing.
function RouteEffects() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = `${getTitle(pathname)} | ${SITE_NAME}`
  }, [pathname])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default RouteEffects