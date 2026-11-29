import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProductForm from '../../components/admin/ProductForm'
import { addProduct, getProduct, products, updateProduct } from '../../data/products'
import type { ProductInput } from '../../types/productInput'
import { createEmptyValues, valuesFromProduct } from '../../utils/productValidation'

// One page for two jobs: /admin/products/new adds a product,
// /admin/products/<id>/edit changes one.
function AdminProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [saveError, setSaveError] = useState('')
  const saving = useRef(false)

  const editing = id ? getProduct(id) : undefined

  if (id && !editing) {
    return (
      <div className="py-10">
        <h2 className="font-display text-2xl">Product not found</h2>
        <p className="mt-3 text-sm text-ink/70">
          That product doesn't exist (it may have been deleted).
        </p>
        <Link
          to="/admin/products"
          className="mt-6 inline-block text-xs uppercase tracking-[0.25em] underline underline-offset-4 hover:text-ink"
        >
          Back to products
        </Link>
      </div>
    )
  }

  const otherNames = products
    .filter((product) => product.id !== editing?.id)
    .map((product) => product.name)

  // The form checks the fields first. This sends the product to the server.
  const handleSave = (input: ProductInput): boolean => {
    if (saving.current) return true

    saving.current = true
    setSaveError('')

    const request = editing ? updateProduct(editing.id, input) : addProduct(input)

    request
      .then((saved) => {
        navigate('/admin/products', {
          state: { message: `${saved.name} was ${editing ? 'updated' : 'added'}.` },
        })
      })
      .catch((error: unknown) => {
        setSaveError(
          error instanceof Error ? error.message : 'Could not save the product.',
        )
      })
      .finally(() => {
        saving.current = false
      })

    return true
  }

  return (
    <div>
      <Link
        to="/admin/products"
        className="text-xs uppercase tracking-[0.25em] underline underline-offset-4 hover:text-ink"
      >
        Back to products
      </Link>

      <h2 className="mt-6 font-display text-2xl">
        {editing ? `Edit ${editing.name}` : 'Add a product'}
      </h2>

      <p role="alert" className="mt-4 min-h-6 text-sm text-red-700">
        {saveError}
      </p>

      <div className="mt-4">
        {/* The key makes React start a fresh form when the product changes. */}
        <ProductForm
          key={editing?.id ?? 'new'}
          initialValues={editing ? valuesFromProduct(editing) : createEmptyValues()}
          otherNames={otherNames}
          submitLabel={editing ? 'Save changes' : 'Add product'}
          onSave={handleSave}
          onCancel={() => navigate('/admin/products')}
        />
      </div>
    </div>
  )
}

export default AdminProductForm