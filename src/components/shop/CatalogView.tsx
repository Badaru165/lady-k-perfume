import type { ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Button from '../ui/Button'
import Container from '../ui/Container'
import ProductCard from '../product/ProductCard'
import { categories } from '../../data/categories'
import type { CategorySlug, Product } from '../../types'
import {
  isSortKey,
  searchText,
  sortOptions,
  sortProducts,
} from '../../utils/catalog'
import type { SortKey } from '../../utils/catalog'

type CatalogViewProps = {
  eyebrow: string
  title: string
  description?: string
  products: Product[]
  activeCategory?: CategorySlug
}

const chipBase =
  'border px-4 py-2 text-xs uppercase tracking-[0.25em] transition-colors'
const chipActive = 'border-noir bg-noir text-cream'
const chipIdle = 'border-ink/30 text-ink/80 hover:border-ink hover:text-ink'

function CatalogView({
  eyebrow,
  title,
  description,
  products,
  activeCategory,
}: CatalogViewProps) {
  // The search words and the sort choice live in the address bar.
  const [params, setParams] = useSearchParams()

  const query = params.get('q') ?? ''
  const sortParam = params.get('sort')
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'featured'

  // Filter by the search words, then sort what is left.
  const term = query.trim().toLowerCase()
  const matches = term
    ? products.filter((product) => searchText(product).includes(term))
    : products
  const visible = sortProducts(matches, sort)

  const hasFilters = term !== '' || sort !== 'featured'

  // Change one value in the address and keep the others.
  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)

    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }

    // "replace" updates the current history entry, so typing doesn't
    // fill the Back button with one entry per letter.
    setParams(next, { replace: true })
  }

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) =>
    setParam('q', event.target.value)

  const handleSort = (event: ChangeEvent<HTMLSelectElement>) =>
    setParam('sort', event.target.value === 'featured' ? '' : event.target.value)

  const clearFilters = () => setParams({}, { replace: true })

  return (
    <section className="min-h-screen bg-cream pb-24 pt-32 lg:pb-32 lg:pt-40">
      <Container>
        <header className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.4em] text-ink/60">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">{title}</h1>
          {description && (
            <p className="mt-6 leading-relaxed text-ink/80">{description}</p>
          )}
        </header>

        {/* Category buttons */}
        <nav aria-label="Categories" className="mt-12 flex flex-wrap gap-3">
          <Link
            to="/shop"
            aria-current={!activeCategory ? 'page' : undefined}
            className={`${chipBase} ${!activeCategory ? chipActive : chipIdle}`}
          >
            All
          </Link>

          {categories.map((category) => {
            const isActive = category.slug === activeCategory

            return (
              <Link
                key={category.slug}
                to={`/category/${category.slug}`}
                aria-current={isActive ? 'page' : undefined}
                className={`${chipBase} ${isActive ? chipActive : chipIdle}`}
              >
                {category.label}
              </Link>
            )
          })}
        </nav>

        {/* Search and sort */}
        <div className="mt-10 flex flex-col gap-6 border-y border-champagne py-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1 sm:max-w-sm">
            <label htmlFor="catalog-search" className="sr-only">
              Search fragrances
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={handleSearch}
              placeholder="Search by name or note"
              className="w-full border-b border-ink/40 bg-transparent px-1 py-3 text-ink placeholder:text-ink/50 focus:border-ink focus:outline-none"
            />
          </div>

          <div className="flex items-end gap-6">
            <div>
              <label htmlFor="catalog-sort" className="sr-only">
                Sort by
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={handleSort}
                className="border-b border-ink/40 bg-transparent py-3 text-sm text-ink focus:border-ink focus:outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="pb-3 text-xs uppercase tracking-[0.25em] text-ink/70 underline underline-offset-4 hover:text-ink"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <p role="status" className="mt-6 text-sm text-ink/70">
          {visible.length === 1 ? '1 fragrance' : `${visible.length} fragrances`}
        </p>

        {visible.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-16 text-center">
            <p className="font-display text-2xl">No fragrances found</p>
            <p className="mx-auto mt-3 max-w-sm text-ink/70">
              Try a different word, or clear your search.
            </p>
            <Button
              variant="outline-dark"
              onClick={clearFilters}
              className="mt-8"
            >
              Clear search
            </Button>
          </div>
        )}
      </Container>
    </section>
  )
}

export default CatalogView