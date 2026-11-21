import type { ProductSize } from '../../types'
import { formatPrice } from '../../utils/formatPrice'

type SizePickerProps = {
  sizes: ProductSize[]
  selectedIndex: number
  onChange: (index: number) => void
  disabled?: boolean
}

function SizePicker({
  sizes,
  selectedIndex,
  onChange,
  disabled = false,
}: SizePickerProps) {
  return (
    <fieldset disabled={disabled}>
      <legend className="text-xs uppercase tracking-[0.3em] text-ink/60">
        Size
      </legend>

      <div className="mt-3 flex flex-wrap gap-3">
        {sizes.map((size, index) => (
          <label key={size.label} className="cursor-pointer">
            {/* A real radio button, hidden visually but fully usable with a
                keyboard and screen reader. The span after it is what you see. */}
            <input
              type="radio"
              name="size"
              value={size.label}
              checked={index === selectedIndex}
              onChange={() => onChange(index)}
              className="peer sr-only"
            />
            <span className="block border border-ink/30 px-5 py-3 text-sm transition-colors hover:border-ink peer-checked:border-noir peer-checked:bg-noir peer-checked:text-cream peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              {size.label} · {formatPrice(size.price)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default SizePicker