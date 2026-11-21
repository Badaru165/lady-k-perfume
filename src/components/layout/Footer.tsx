import { Link } from 'react-router-dom'
import Container from '../ui/Container'
import { contact, phoneHref } from '../../config/contact'
import { categories } from '../../data/categories'

const companyLinks = [
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Track your order', to: '/track' },
  { label: 'My account', to: '/account' },
  { label: 'Cart', to: '/cart' },
]

const linkStyle = 'text-cream/70 transition-colors hover:text-cream'
const headingStyle = 'text-xs uppercase tracking-[0.3em] text-gold'

function Footer() {
  const socialLinks = contact.social.filter((item) => item.url)

  return (
    <footer className="bg-noir text-cream">
      <Container className="grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="inline-flex flex-col leading-none">
            <span className="font-display text-2xl tracking-[0.3em]">LADY K</span>
            <span className="mt-1 text-[0.6rem] uppercase tracking-[0.5em] text-cream/70">
              Perfume Shop
            </span>
          </Link>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream/70">
            Rare ingredients, quiet confidence. Fragrances made to be
            remembered.
          </p>
        </div>

        <nav aria-label="Shop links">
          <h2 className={headingStyle}>Shop</h2>
          <ul className="mt-6 space-y-3 text-sm">
            <li>
              <Link to="/shop" className={linkStyle}>
                All fragrances
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <Link to={`/category/${category.slug}`} className={linkStyle}>
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company links">
          <h2 className={headingStyle}>Company</h2>
          <ul className="mt-6 space-y-3 text-sm">
            {companyLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkStyle}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={headingStyle}>Get in touch</h2>
          <ul className="mt-6 space-y-3 text-sm">
            <li>
              <a href={`mailto:${contact.email}`} className={linkStyle}>
                {contact.email}
              </a>
            </li>
            <li>
              <a href={phoneHref(contact.phone)} className={linkStyle}>
                {contact.phone}
              </a>
            </li>
            {socialLinks.map((item) => (
              <li key={item.label}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className={linkStyle}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-cream/10">
        <Container className="py-6 text-xs text-cream/60">
          © {new Date().getFullYear()} LADY K PERFUME SHOP. All rights reserved.
        </Container>
      </div>
    </footer>
  )
}

export default Footer