import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../components/ui/Button'
import { getCategory } from '../../data/categories'
import {
  deleteProduct,
  products,
  resetProducts,
  setProductStock,
} from '../../data/products'
import { formatPrice } from '../../utils/formatPrice'

function AdminProducts() {
  const location = useLocation()

  // A message sent from the form page ("Velvet Rose was updated.").
  const [message, setMessage] = useState(
    () => (location.state as { message?: string } | null)?.message ?? '',
  )

  // The product list lives in data/products.ts, not in React. After changing it,
  // this counter changes, which makes React draw the page again with the new list.
  const [, setVersion] = useState(0)
  const refresh = () => setVersion((current) => current + 1)

  const outOfStock = products.filter((product) => !product.inStock).length

  const handleStock = (id: string, name: string, inStock: boolean) => {
    if (setProductStock(id, inStock)) {
      setMessage(`${name} is now ${inStock ? 'in stock' : 'out of stock'}.`)
    } else {
      setMessage('Could not save that change. The browser storage may be full.')
    }
    refresh()
  }

  const handleDelete = (id: string, name: string) => {
    if (
      window.confirm(
        `Delete "${name}"? It disappears from the shop. Orders and carts that already include it are not changed.`,
      )
    ) {
      setMessage(deleteProduct(id) ? `${name} was deleted.` : 'Could not delete it.')
      refresh()
    }
  }

  const handleReset = () => {
    if (
      window.confirm(
        'Go back to the original products? Every product you added or changed will be lost.',
      )
    ) {
      resetProducts()
      setMessage('The original products are back.')
      refresh()
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Products</h2>
          <p className="mt-2 text-sm text-ink/70">
            {products.length} {products.length === 1 ? 'product' : 'products'},{' '}
            {outOfStock} out of stock.
          </p>
        </div>

        <Button variant="dark" to="/admin/products/new">
          Add a product
        </Button>
      </div>

      <p role="status" className="mt-4 min-h-6 text-sm text-ink/80">
        {message}
      </p>

      {products.length === 0 ? (
        <p className="mt-6 border-y border-champagne py-12 text-center text-sm text-ink/70">
          There are no products. Add one, or go back to the original products.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <caption className="sr-only">Products</caption>
            <thead>
              <tr className="border-b border-ink/20 text-xs uppercase tracking-[0.2em] text-ink/60">
                <th scope="col" className="py-3 pr-4 font-normal">Product</th>
                <th scope="col" className="py-3 pr-4 font-normal">Categories</th>
                <th scope="col" className="py-3 pr-4 font-normal">Sizes</th>
                <th scope="col" className="py-3 pr-4 font-normal">Stock</th>
                <th scope="col" className="py-3 font-normal">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne">
              {products.map((product) => (
                <tr key={product.id}>
                  <th scope="row" className="py-4 pr-4 font-medium">
                    <div className="flex items-center gap-3">
                      <div className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden bg-champagne">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-xs text-ink/30">LK</span>
                        )}
                      </div>
                      {product.name}
                    </div>
                  </th>
                  <td className="py-4 pr-4 text-ink/80">
                    {product.categories
                      .map((slug) => getCategory(slug)?.label ?? slug)
                      .join(', ')}
                  </td>
                  <td className="py-4 pr-4 text-ink/80">
                    {product.sizes.map((size) => (
                      <span key={size.label} className="block">
                        {size.label} · {formatPrice(size.price)}
                      </span>
                    ))}
                  </td>
                  <td className="py-4 pr-4">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={product.inStock}
                      aria-label={`${product.name} is ${product.inStock ? 'in stock' : 'out of stock'}. Change it.`}
                      onClick={() =>
                        handleStock(product.id, product.name, !product.inStock)
                      }
                      className={`rounded-full px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] ${
                        product.inStock
                          ? 'bg-green-100 text-green-900'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {product.inStock ? 'In stock' : 'Out of stock'}
                    </button>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex justify-end gap-5">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        aria-label={`Edit ${product.name}`}
                        className="text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id, product.name)}
                        aria-label={`Delete ${product.name}`}
                        className="text-xs uppercase tracking-[0.2em] text-red-700 underline underline-offset-4 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-12 bg-ivory p-6">
        <h3 className="font-display text-xl">Original products</h3>
        <p className="mt-2 max-w-xl text-sm text-ink/80">
          Products you add or change are saved in this browser. You can go back
          to the original eight at any time.
        </p>
        <Button variant="outline-dark" onClick={handleReset} className="mt-6">
          Reset to defaults
        </Button>
      </div>
    </div>
  )
}

export default AdminProducts