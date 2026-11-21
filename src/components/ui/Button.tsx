import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'gold' | 'outline-light' | 'dark' | 'outline-dark'

type ButtonProps = {
  variant?: Variant
  to?: string
  children: ReactNode
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>

const baseStyles =
  'inline-flex items-center justify-center px-8 py-3 text-xs font-normal uppercase tracking-[0.25em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold'

const variantStyles: Record<Variant, string> = {
  gold: 'bg-gold text-noir hover:bg-champagne',
  'outline-light': 'border border-gold text-gold hover:bg-gold hover:text-noir',
  dark: 'bg-noir text-cream hover:bg-chocolate',
  'outline-dark': 'border border-noir text-noir hover:bg-noir hover:text-cream',
}

function Button({
  variant = 'gold',
  to,
  children,
  className = '',
  ...rest
}: ButtonProps) {
  const classes = `${baseStyles} ${variantStyles[variant]} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  )
}

export default Button