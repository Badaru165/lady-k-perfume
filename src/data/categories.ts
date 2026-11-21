import type { CategorySlug } from '../types'

export type Category = {
  slug: CategorySlug
  label: string // short name, used on the buttons
  title: string // the big heading on the category page
  description: string
}

// The same six slugs as the footer links and the CategorySlug type.
export const categories: Category[] = [
  {
    slug: 'womens',
    label: "Women's",
    title: "Women's fragrances",
    description:
      'Florals, vanilla and warm amber, made to linger on the skin.',
  },
  {
    slug: 'mens',
    label: "Men's",
    title: "Men's fragrances",
    description: 'Deep woods, spice and amber with quiet confidence.',
  },
  {
    slug: 'unisex',
    label: 'Unisex',
    title: 'Unisex fragrances',
    description: 'Scents that belong to everyone who wears them.',
  },
  {
    slug: 'luxury',
    label: 'Luxury',
    title: 'The luxury collection',
    description:
      'Our most exclusive blends, composed with precious woods, resins and florals.',
  },
  {
    slug: 'body-sprays',
    label: 'Body sprays',
    title: 'Body sprays',
    description: 'Light, fresh and easy to wear every day.',
  },
  {
    slug: 'perfume-oils',
    label: 'Perfume oils',
    title: 'Perfume oils',
    description: 'Skin-close oils, applied with a single touch.',
  },
]

// Finds a category from the address. Returns undefined if the slug is not one of the six.
export function getCategory(slug: string | undefined) {
  return categories.find((category) => category.slug === slug)
}