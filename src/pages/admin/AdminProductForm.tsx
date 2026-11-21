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

  const handleSave = (input: ProductInput): boolean => {
    const saved = editing ? updateProduct(editing.id, input) : addProduct(input)
    if (!saved) return false

    navigate('/admin/products', {
      state: { message: `${saved.name} was ${editing ? 'updated' : 'added'}.` },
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

      <div className="mt-8">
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