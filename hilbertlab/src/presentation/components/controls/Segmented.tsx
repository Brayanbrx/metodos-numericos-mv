interface SegmentedProps<T extends string> {
  legend: string
  options: readonly { id: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** Grupo de botones excluyentes; el seleccionado se anuncia con aria-pressed. */
export function Segmented<T extends string>({ legend, options, value, onChange }: SegmentedProps<T>) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-medium text-body">{legend}</legend>
      <div className="inline-flex w-fit rounded-md border border-line-strong bg-white p-0.5">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={`rounded px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ink-2 ${
              value === option.id ? 'bg-ink text-white' : 'text-body hover:bg-wash'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
