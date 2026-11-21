import type { Product } from './index'

// Everything the admin types into the form. The shop adds the id itself,
// and works out the starting price from the sizes.
export type ProductInput = Omit<Product, 'id' | 'price'>