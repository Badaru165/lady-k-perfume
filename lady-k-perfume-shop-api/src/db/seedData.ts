// The same eight products as the frontend. Prices are whole naira.
export type SeedProduct = {
  id: string
  name: string
  brand: string
  gender: 'Women' | 'Men' | 'Unisex'
  description: string
  categories: string[]
  notes: { top: string[]; heart: string[]; base: string[] }
  featured: boolean
  isNew: boolean
  popular: boolean
  inStock: boolean
  sizes: { label: string; price: number }[]
}

export const seedProducts: SeedProduct[] = [
  {
    id: '1',
    name: 'Velvet Rose',
    brand: '',
    gender: 'Women',
    description:
      'A soft, romantic floral built around deep rose petals and a warm vanilla finish. Made for evenings that deserve to be remembered.',
    categories: ['womens'],
    notes: {
      top: ['Bergamot', 'Pink Pepper'],
      heart: ['Rose', 'Jasmine'],
      base: ['Vanilla', 'Musk'],
    },
    featured: true,
    isNew: false,
    popular: true,
    inStock: true,
    sizes: [
      { label: '50 ml', price: 130000 },
      { label: '100 ml', price: 205000 },
    ],
  },
  {
    id: '2',
    name: 'Amber Noir',
    brand: '',
    gender: 'Men',
    description:
      'A dark, confident amber with smoky woods and a trace of leather. Strong presence, slow to fade.',
    categories: ['mens', 'luxury'],
    notes: {
      top: ['Cardamom', 'Black Pepper'],
      heart: ['Leather', 'Cedar'],
      base: ['Amber', 'Patchouli'],
    },
    featured: true,
    isNew: false,
    popular: false,
    inStock: true,
    sizes: [
      { label: '50 ml', price: 180000 },
      { label: '100 ml', price: 285000 },
    ],
  },
  {
    id: '3',
    name: 'Golden Jasmine',
    brand: '',
    gender: 'Women',
    description:
      'Sun-warmed jasmine wrapped in honeyed amber. Bright at first, then soft and glowing on the skin.',
    categories: ['womens'],
    notes: {
      top: ['Mandarin', 'Peach'],
      heart: ['Jasmine', 'Orange Blossom'],
      base: ['Honey', 'Sandalwood'],
    },
    featured: true,
    isNew: false,
    popular: true,
    inStock: true,
    sizes: [
      { label: '50 ml', price: 145000 },
      { label: '100 ml', price: 225000 },
    ],
  },
  {
    id: '4',
    name: 'Midnight Oud',
    brand: '',
    gender: 'Unisex',
    description:
      'Rich oud and resin with a whisper of spice. A deep, mysterious scent for anyone who likes to be remembered.',
    categories: ['unisex', 'luxury'],
    notes: {
      top: ['Saffron', 'Cinnamon'],
      heart: ['Oud', 'Rose'],
      base: ['Amber', 'Incense'],
    },
    featured: true,
    isNew: false,
    popular: false,
    inStock: true,
    sizes: [
      { label: '50 ml', price: 225000 },
      { label: '100 ml', price: 360000 },
    ],
  },
  {
    id: '5',
    name: 'Vanilla Silk',
    brand: '',
    gender: 'Women',
    description:
      'A light, creamy body spray that feels like silk on the skin. Sweet, gentle and easy to wear every day.',
    categories: ['womens', 'body-sprays'],
    notes: {
      top: ['Pear', 'Pink Pepper'],
      heart: ['Orchid', 'Jasmine'],
      base: ['Vanilla', 'Musk'],
    },
    featured: false,
    isNew: true,
    popular: false,
    inStock: true,
    sizes: [
      { label: '100 ml', price: 105000 },
      { label: '250 ml', price: 165000 },
    ],
  },
  {
    id: '6',
    name: 'Citrus Dawn',
    brand: '',
    gender: 'Unisex',
    description:
      'A fresh morning splash of citrus and green leaves. Clean, bright and made for warm days.',
    categories: ['unisex', 'body-sprays'],
    notes: {
      top: ['Lemon', 'Grapefruit'],
      heart: ['Neroli', 'Green Tea'],
      base: ['White Musk', 'Cedar'],
    },
    featured: false,
    isNew: true,
    popular: true,
    inStock: true,
    sizes: [
      { label: '100 ml', price: 90000 },
      { label: '250 ml', price: 145000 },
    ],
  },
  {
    id: '7',
    name: 'Pearl Musk',
    brand: '',
    gender: 'Unisex',
    description:
      'A soft, skin-close perfume oil. Clean white musk with a creamy glow, applied with a single touch.',
    categories: ['unisex', 'perfume-oils'],
    notes: {
      top: ['Pear', 'Bergamot'],
      heart: ['Lily', 'Freesia'],
      base: ['White Musk', 'Amber'],
    },
    featured: false,
    isNew: true,
    popular: true,
    inStock: true,
    sizes: [
      { label: '10 ml', price: 70000 },
      { label: '30 ml', price: 105000 },
    ],
  },
  {
    id: '8',
    name: 'Royal Saffron',
    brand: '',
    gender: 'Unisex',
    description:
      'Our most exclusive blend: precious saffron, rose and aged woods. A fragrance made to feel like a ceremony.',
    categories: ['luxury'],
    notes: {
      top: ['Saffron', 'Bergamot'],
      heart: ['Rose', 'Oud'],
      base: ['Amber', 'Vanilla', 'Sandalwood'],
    },
    featured: false,
    isNew: true,
    popular: false,
    inStock: true,
    sizes: [
      { label: '50 ml', price: 270000 },
      { label: '100 ml', price: 435000 },
    ],
  },
]