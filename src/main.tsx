import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import AuthProvider from './context/AuthProvider'
import CartProvider from './context/CartProvider'
import RouteEffects from './components/layout/RouteEffects'
import { loadProducts } from './data/products'
import { fetchCurrentUser } from './utils/auth'

// Loads the CSS file(s) in the src folder, whatever they are called.
import.meta.glob('./**/*.css', { eager: true })

// The 3D bottle is the heaviest part of the site. Start downloading it in the
// background shortly after the first page appears.
window.setTimeout(() => {
  void import('./components/home/hero/scene/BottleStage')
}, 1200)

// Ask the server for the products, and who is signed in, BEFORE the first page
// is drawn, so every page starts with the real data.
const [, initialUser] = await Promise.all([loadProducts(), fetchCurrentUser()])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider initialUser={initialUser}>
        <CartProvider>
          <RouteEffects />
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)