import { z } from 'zod'

const categorySlugs = [
  'womens',
  'mens',
  'unisex',
  'luxury',
  'body-sprays',
  'perfume-oils',
  'body-mists',
  'air-fresheners',
  'candles',
  'diffusers',
  'deodorants',
  'roll-ons',
  'mini-perfumes',
] as const

const noteList = z.array(z.string().trim().min(1).max(40)).min(1).max(6)

// What the admin may send when adding or editing a product.
export const productSchema = z.object({
  name: z.string().trim().min(2, 'Please enter the perfume name.').max(60),

  brand: z.string().trim().max(60).default(''),

  gender: z.enum(['Women', 'Men', 'Unisex']),

  description: z
    .string()
    .trim()
    .min(20, 'Please write a description of at least 20 characters.')
    .max(1000),

  categories: z.array(z.enum(categorySlugs)).min(1, 'Choose at least one category.'),

  sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(30),
        price: z.number().int().min(1).max(100000000),
      }),
    )
    .min(1)
    .max(4)
    .refine(
      (sizes) =>
        new Set(sizes.map((size) => size.label.toLowerCase())).size === sizes.length,
      'Two sizes have the same name.',
    ),

  notes: z.object({ top: noteList, heart: noteList, base: noteList }),

  featured: z.boolean(),
  isNew: z.boolean(),
  popular: z.boolean(),
  inStock: z.boolean(),

  image: z
    .string()
    .max(500000)
    .regex(
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/,
      'That is not a valid image.',
    )
    .nullish(),
})

export const stockSchema = z.object({ inStock: z.boolean() })

export type ProductInput = z.infer<typeof productSchema>