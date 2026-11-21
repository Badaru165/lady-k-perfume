import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import AuthProvider from './context/AuthProvider'
import CartProvider from './context/CartProvider'
import RouteEffects from './components/layout/RouteEffects'

// Loads the CSS file(s) in the src folder, whatever they are called.
import.meta.glob('./**/*.css', { eager: true })

// The 3D bottle is the heaviest part of the site. Start downloading it in the
// background shortly after the first page appears (for example, while the
// visitor is on the login page), so the homepage doesn't have to wait for it.
window.setTimeout(() => {
  void import('./components/home/hero/scene/BottleStage')
}, 1200)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <RouteEffects />
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)