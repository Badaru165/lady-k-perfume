import type { CategorySlug } from '../types'

export type Category = {
  slug: CategorySlug
  label: string
  title: string
  description: string
}

export const categories: Category[] = [
  {
    slug: 'womens',
    label: "Women's",
    title: "Women's fragrances",
    description: 'Florals, vanilla and warm amber, made to linger on the skin.',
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
    description: 'Our most exclusive fragrance collection.',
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
  {
    slug: 'body-mists',
    label: 'Body mists',
    title: 'Body mists',
    description: 'Refreshing, delicate scents for everyday wear.',
  },
  {
    slug: 'air-fresheners',
    label: 'Air fresheners',
    title: 'Air fresheners',
    description: 'Bring beautiful fragrance into your surroundings.',
  },
  {
    slug: 'candles',
    label: 'Scented candles',
    title: 'Scented candles',
    description: 'Create a warm and fragrant atmosphere.',
  },
  {
    slug: 'diffusers',
    label: 'Diffusers',
    title: 'Diffusers',
    description: 'Continuous fragrance for your favourite spaces.',
  },
  {
    slug: 'deodorants',
    label: 'Deodorants',
    title: 'Deodorants',
    description: 'Everyday freshness and comfort.',
  },
  {
    slug: 'roll-ons',
    label: 'Roll-ons',
    title: 'Roll-ons',
    description: 'Convenient fragrance and freshness on the go.',
  },
  {
    slug: 'mini-perfumes',
    label: 'Mini perfumes',
    title: 'Mini perfumes',
    description: 'Small sizes of your favourite fragrances.',
  },
]

export function getCategory(slug: string | undefined) {
  return categories.find((category) => category.slug === slug)
}