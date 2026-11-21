import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import Container from '../ui/Container'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

function Navbar() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const { count: cartCount } = useCart()
  const { user } = useAuth()

  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40)

      // The navbar turns cream once the store (the cream zone) reaches the
      // top of the screen. Home.tsx places an invisible marker there.
      const marker = document.getElementById('store-start')
      setPastHero(
        marker
          ? marker.getBoundingClientRect().top <= 80
          : window.scrollY > window.innerHeight,
      )
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [pathname])

  // A dark bar with light text is used on the home page while the dark zones are on screen.
  // Everywhere else (and on the home page once we are in the store) the bar is cream.
  const darkBar = isHome && !pastHero

  const headerStyle = darkBar
    ? scrolled || menuOpen
      ? 'bg-noir/90 text-cream backdrop-blur-md'
      : 'bg-transparent text-cream'
    : 'border-b border-champagne bg-cream/95 text-ink backdrop-blur-md'

  const linkStyle = ({ isActive }: { isActive: boolean }) =>
    `border-b pb-1 text-xs uppercase tracking-[0.25em] transition-opacity hover:opacity-100 ${
      isActive ? 'border-current opacity-100' : 'border-transparent opacity-70'
    }`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${headerStyle}`}
    >
      <Container className="flex h-20 items-center justify-between">
        <Link
          to="/"
          className="flex flex-col leading-none"
          onClick={() => setMenuOpen(false)}
        >
          <span className="font-display text-2xl tracking-[0.3em]">LADY K</span>
          <span className="mt-1 text-[0.6rem] uppercase tracking-[0.5em] opacity-70">
            Perfume Shop
          </span>
        </Link>

        <nav className="hidden items-center gap-10 md:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={linkStyle}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link
            to="/shop"
            aria-label="Search the shop"
            className="opacity-80 transition-opacity hover:opacity-100"
          >
            <Search size={20} strokeWidth={1.5} />
          </Link>

          <Link
            to={user ? '/account' : '/login'}
            aria-label={user ? 'My account' : 'Sign in'}
            className="opacity-80 transition-opacity hover:opacity-100"
          >
            <User size={20} strokeWidth={1.5} />
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart, ${cartCount} items`}
            className="relative opacity-80 transition-opacity hover:opacity-100"
          >
            <ShoppingBag size={20} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[0.6rem] font-medium text-noir">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden"
          >
            {menuOpen ? (
              <X size={22} strokeWidth={1.5} />
            ) : (
              <Menu size={22} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </Container>

      {menuOpen && (
        <nav className="border-t border-current/10 md:hidden" aria-label="Mobile navigation">
          <Container className="flex flex-col gap-6 py-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={(state) => `${linkStyle(state)} self-start`}
              >
                {link.label}
              </NavLink>
            ))}
          </Container>
        </nav>
      )}
    </header>
  )
}

export default Navbar