import type { ChangeEvent } from 'react'

type FormFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  type?: string
  autoComplete?: string
  multiline?: boolean
  rows?: number
  optional?: boolean
}

function FormField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
  multiline = false,
  rows = 3,
  optional = false,
}: FormFieldProps) {
  const errorId = `${id}-error`

  const shared = {
    id,
    value,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    className: `w-full border-b bg-transparent px-1 py-3 text-ink focus:outline-none ${
      error ? 'border-red-700' : 'border-ink/40 focus:border-ink'
    }`,
  }

  return (
    <div>
      <label
        htmlFor={id}
        className="text-xs uppercase tracking-[0.3em] text-ink/60"
      >
        {label}
        {optional && ' (optional)'}
      </label>

      {multiline ? (
        <textarea rows={rows} {...shared} />
      ) : (
        <input type={type} autoComplete={autoComplete} {...shared} />
      )}

      {/* Always on the page, so the layout doesn't jump when a message appears */}
      <p id={errorId} className="mt-1 min-h-5 text-sm text-red-700">
        {error}
      </p>
    </div>
  )
}

export default FormField