import { useId } from 'react'

interface NumberSelectProps {
  label: string
  min: number
  max: number
  value: number
  onChange: (value: number) => void
}

/** Selector de un entero en un rango: no admite valores inválidos, a diferencia de un campo libre. */
export function NumberSelect({ label, min, max, value, onChange }: NumberSelectProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-24 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-blue-900"
      >
        {Array.from({ length: max - min + 1 }, (_, k) => min + k).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}
