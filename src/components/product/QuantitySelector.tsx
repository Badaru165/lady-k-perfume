import { Minus, Plus } from 'lucide-react'

type QuantitySelectorProps = {
  value: number
  max: number
  onChange: (value: number) => void
  disabled?: boolean
}

function QuantitySelector({
  value,
  max,
  onChange,
  disabled = false,
}: QuantitySelectorProps) {
  return (
    <div
      role="group"
      aria-label="Quantity"
      className="inline-flex items-center border border-ink/30"
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        className="flex h-12 w-12 items-center justify-center transition-opacity disabled:opacity-30"
      >
        <Minus size={16} strokeWidth={1.5} />
      </button>

      <span aria-live="polite" className="w-10 text-center text-sm">
        {value}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className="flex h-12 w-12 items-center justify-center transition-opacity disabled:opacity-30"
      >
        <Plus size={16} strokeWidth={1.5} />
      </button>
    </div>
  )
}

export default QuantitySelector