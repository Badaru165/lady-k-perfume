import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import FormField from '../checkout/FormField'
import Button from '../ui/Button'
import { categories } from '../../data/categories'
import type { CategorySlug, ProductGender } from '../../types'
import type { ProductInput } from '../../types/productInput'
import {
  MAX_SIZES,
  toProductInput,
  validateProductValues,
} from '../../utils/productValidation'
import type {
  ProductFormErrors,
  ProductFormValues,
  SizeFormValue,
} from '../../utils/productValidation'
import { resizeImage } from '../../utils/resizeImage'

type ProductFormProps = {
  initialValues: ProductFormValues
  otherNames: string[] // names of the OTHER products, to catch duplicates
  submitLabel: string
  onSave: (input: ProductInput) => boolean // false means saving failed
  onCancel: () => void
}

// The order the fields appear on the page, and where to put the cursor
// when one of them has a mistake.
const errorOrder: (keyof ProductFormErrors)[] = [
  'name',
  'description',
  'categories',
  'sizes',
  'top',
  'heart',
  'base',
]

const focusIds: Record<keyof ProductFormErrors, string> = {
  name: 'product-name',
  description: 'product-description',
  categories: 'product-categories',
  sizes: 'product-size-0-label',
  top: 'product-top',
  heart: 'product-heart',
  base: 'product-base',
}

const chipStyle =
  'block border border-ink/30 px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors hover:border-ink peer-checked:border-noir peer-checked:bg-noir peer-checked:text-cream peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink'

const legendStyle = 'text-xs uppercase tracking-[0.3em] text-ink/60'

function ProductForm({
  initialValues,
  otherNames,
  submitLabel,
  onSave,
  onCancel,
}: ProductFormProps) {
  const [values, setValues] = useState<ProductFormValues>(initialValues)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [formError, setFormError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)

  // Changes some values, and removes the error messages for the given fields.
  const update = (
    patch: Partial<ProductFormValues>,
    ...cleared: (keyof ProductFormErrors)[]
  ) => {
    setValues((current) => ({ ...current, ...patch }))
    setFormError('')

    if (cleared.length > 0) {
      setErrors((current) => {
        const next = { ...current }
        for (const key of cleared) delete next[key]
        return next
      })
    }
  }

  const toggleCategory = (slug: CategorySlug) => {
    const next = values.categories.includes(slug)
      ? values.categories.filter((item) => item !== slug)
      : [...values.categories, slug]

    update({ categories: next }, 'categories')
  }

  const changeSize = (index: number, patch: Partial<SizeFormValue>) => {
    update(
      {
        sizes: values.sizes.map((size, position) =>
          position === index ? { ...size, ...patch } : size,
        ),
      },
      'sizes',
    )
  }

  const addSize = () => {
    update({ sizes: [...values.sizes, { label: '', price: '' }] })
  }

  const removeSize = (index: number) => {
  update(
    { sizes: values.sizes.filter((_, position) => position !== index) },
    'sizes',
  )
}

  const handlePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the same file be chosen again later

    if (!file) return

    setPhotoBusy(true)
    setPhotoError('')

    try {
      update({ image: await resizeImage(file) })
    } catch (error) {
      setPhotoError(
        error instanceof Error ? error.message : 'Could not use that image.',
      )
    } finally {
      setPhotoBusy(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const found = validateProductValues(values, otherNames)
    setErrors(found)

    // Send the admin to the first field that needs fixing.
    const firstKey = errorOrder.find((key) => found[key])
    if (firstKey) {
      document.getElementById(focusIds[firstKey])?.focus()
      return
    }

    const saved = onSave(toProductInput(values))

    if (!saved) {
      setFormError(
        'Could not save. The browser storage may be full or blocked. Try a smaller photo, or delete a product you no longer need.',
      )
    }
  }

  const hasUploadedPhoto = values.image?.startsWith('data:') ?? false

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="max-w-2xl">
        <FormField
          id="product-name"
          label="Name"
          value={values.name}
          onChange={(value) => update({ name: value }, 'name')}
          error={errors.name}
        />

        <FormField
          id="product-brand"
          label="Brand"
          value={values.brand}
          onChange={(value) => update({ brand: value })}
        />

        <div className="mt-4">
          <label
            htmlFor="product-gender"
            className="block text-xs uppercase tracking-[0.3em] text-ink/60"
          >
            Gender
          </label>

          <select
            id="product-gender"
            value={values.gender}
            onChange={(event) =>
              update({ gender: event.target.value as ProductGender })
            }
            className="mt-2 w-full border-b border-ink/40 bg-transparent py-3 text-ink focus:border-ink focus:outline-none"
          >
            <option value="Women">Women</option>
            <option value="Men">Men</option>
            <option value="Unisex">Unisex</option>
          </select>
        </div>

        <FormField
          id="product-description"
          label="Description"
          multiline
          rows={4}
          value={values.description}
          onChange={(value) => update({ description: value }, 'description')}
          error={errors.description}
        />

        <fieldset id="product-categories" tabIndex={-1} className="outline-none">
          <legend className={legendStyle}>Categories</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {categories.map((category) => (
              <label key={category.slug} className="cursor-pointer">
                <input
                  type="checkbox"
                  checked={values.categories.includes(category.slug)}
                  onChange={() => toggleCategory(category.slug)}
                  className="peer sr-only"
                />
                <span className={chipStyle}>{category.label}</span>
              </label>
            ))}
          </div>
          <p className="mt-1 min-h-5 text-sm text-red-700">{errors.categories}</p>
        </fieldset>

        <fieldset id="product-sizes" className="mt-4">
          <legend className={legendStyle}>Sizes and prices (in naira)</legend>

          <div className="mt-4 space-y-2">
            {values.sizes.map((size, index) => (
              <div
                key={index}
                className="grid grid-cols-[1fr_1fr_auto] items-start gap-4"
              >
                <FormField
                  id={`product-size-${index}-label`}
                  label="Size name"
                  value={size.label}
                  onChange={(value) => changeSize(index, { label: value })}
                />
                <FormField
                  id={`product-size-${index}-price`}
                  label="Price (₦)"
                  value={size.price}
                  onChange={(value) => changeSize(index, { price: value })}
                />
                {values.sizes.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeSize(index)}
                    aria-label={`Remove size ${index + 1}`}
                    className="mt-6 py-3 text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
                  >
                    Remove
                  </button>
                ) : (
                  <span />
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {values.sizes.length < MAX_SIZES && (
              <button
                type="button"
                onClick={addSize}
                className="text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
              >
                Add another size
              </button>
            )}
            <p className="min-h-5 text-sm text-red-700">{errors.sizes}</p>
          </div>
        </fieldset>

        <div className="mt-8">
          <FormField
            id="product-top"
            label="Top notes (separate with commas)"
            value={values.top}
            onChange={(value) => update({ top: value }, 'top')}
            error={errors.top}
          />
          <FormField
            id="product-heart"
            label="Heart notes (separate with commas)"
            value={values.heart}
            onChange={(value) => update({ heart: value }, 'heart')}
            error={errors.heart}
          />
          <FormField
            id="product-base"
            label="Base notes (separate with commas)"
            value={values.base}
            onChange={(value) => update({ base: value }, 'base')}
            error={errors.base}
          />
        </div>

        <fieldset className="mt-4">
          <legend className={legendStyle}>Show this product</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={values.inStock}
                onChange={(event) => update({ inStock: event.target.checked })}
                className="h-4 w-4 accent-noir"
              />
              In stock
            </label>
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(event) => update({ featured: event.target.checked })}
                className="h-4 w-4 accent-noir"
              />
              Featured collection (homepage)
            </label>
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={values.isNew}
                onChange={(event) => update({ isNew: event.target.checked })}
                className="h-4 w-4 accent-noir"
              />
              New arrival (homepage and "New" tag)
            </label>
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={values.popular}
                onChange={(event) => update({ popular: event.target.checked })}
                className="h-4 w-4 accent-noir"
              />
              Popular (homepage)
            </label>
          </div>
        </fieldset>

        <div className="mt-10">
          <p className={legendStyle}>Photo</p>

          <div className="mt-4 flex flex-wrap items-start gap-6">
            <div className="flex h-40 w-32 items-center justify-center overflow-hidden bg-champagne">
              {values.image ? (
                <img
                  src={values.image}
                  alt="Product preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-3xl tracking-[0.2em] text-ink/30">
                  LK
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <label htmlFor="product-photo" className="sr-only">
                Choose a product photo
              </label>
              <input
                id="product-photo"
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                className="block max-w-full text-sm file:mr-4 file:border file:border-ink/30 file:bg-transparent file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-[0.2em] hover:file:border-ink"
              />

              <p className="mt-3 text-xs leading-relaxed text-ink/60">
                A portrait photo (taller than wide) with space around the
                bottle works best. It is shrunk automatically. Without a photo,
                the shop shows the LK placeholder.
              </p>

              {hasUploadedPhoto && (
                <button
                  type="button"
                  onClick={() => update({ image: undefined })}
                  className="mt-3 text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-ink"
                >
                  Remove photo
                </button>
              )}

              {values.image && !hasUploadedPhoto && (
                <p className="mt-3 text-xs text-ink/60">
                  This photo comes from the src/assets/products folder.
                </p>
              )}

              <p role="status" className="mt-2 min-h-5 text-sm text-ink/70">
                {photoBusy && 'Processing the photo...'}
              </p>
              <p role="alert" className="min-h-5 text-sm text-red-700">
                {photoError}
              </p>
            </div>
          </div>
        </div>

        <p role="alert" className="mt-6 min-h-6 text-sm text-red-700">
          {formError}
        </p>

        <div className="mt-4 flex flex-wrap gap-4">
          <Button
            type="submit"
            variant="dark"
            disabled={photoBusy}
            className="disabled:opacity-50"
          >
            {submitLabel}
          </Button>
          <Button variant="outline-dark" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  )
}

export default ProductForm