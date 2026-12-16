import { useId, useState, useTransition, type FormEvent } from 'react'
import { LoaderCircle, Play } from 'lucide-react'
import { MAX_ORDER, MIN_ORDER, validateOrderInput } from '../../../application/calculate-matrix'
import { subscript } from '../../format'
import { DISPLAY_DECIMAL_OPTIONS, useSettings, type DisplayFormat } from '../../state/settings'

const FORMATS: { id: DisplayFormat; label: string }[] = [
  { id: 'fraction', label: 'Fracciones' },
  { id: 'decimal', label: 'Decimales' },
]

export function CalculatorControls() {
  const { order, setOrder, displayFormat, setDisplayFormat, displayDecimals, setDisplayDecimals } = useSettings()
  const [draft, setDraft] = useState(String(order))
  const [error, setError] = useState<string | null>(null)
  // El cálculo de órdenes altos tarda unas décimas de segundo: la transición permite
  // mostrar «Calculando…» y mantener la página anterior visible mientras tanto.
  const [calculating, startCalculation] = useTransition()
  const orderId = useId()
  const decimalsId = useId()
  const errorId = useId()

  const draftOrder = draft.trim() === '' ? Number.NaN : Number(draft)
  const pending = !error && draftOrder !== order && validateOrderInput(draftOrder) === null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const message = validateOrderInput(draftOrder)
    setError(message)
    if (message === null) startCalculation(() => setOrder(draftOrder))
  }

  return (
    <section aria-label="Parámetros" className="mb-8 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
          <label htmlFor={orderId} className="text-sm font-medium text-slate-700">
            Orden N ({MIN_ORDER} a {MAX_ORDER})
          </label>
          <div className="flex gap-2">
            <input
              id={orderId}
              type="number"
              inputMode="numeric"
              min={MIN_ORDER}
              max={MAX_ORDER}
              step={1}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value)
                setError(null)
              }}
              aria-invalid={error !== null}
              aria-describedby={error ? errorId : undefined}
              className={`w-24 rounded-md border px-3 py-2 font-mono tabular-nums text-slate-900 focus:outline-2 focus:outline-blue-900 ${
                error ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            <button
              type="submit"
              disabled={calculating}
              className="inline-flex items-center gap-2 rounded-md bg-blue-950 px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 disabled:cursor-wait disabled:opacity-70"
            >
              {calculating ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="size-4" aria-hidden="true" />
              )}
              {calculating ? 'Calculando…' : 'Generar'}
            </button>
          </div>
        </form>

        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-sm font-medium text-slate-700">Formato de la matriz</legend>
          <div className="inline-flex rounded-md border border-slate-300 p-0.5">
            {FORMATS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={displayFormat === id}
                onClick={() => setDisplayFormat(id)}
                className={`rounded px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-900 ${
                  displayFormat === id ? 'bg-blue-950 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1">
          <label htmlFor={decimalsId} className="text-sm font-medium text-slate-700">
            Decimales mostrados
          </label>
          <select
            id={decimalsId}
            value={displayDecimals}
            onChange={(event) => setDisplayDecimals(Number(event.target.value))}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-blue-900"
          >
            {DISPLAY_DECIMAL_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 min-h-5 text-sm" aria-live="polite">
        {error ? (
          <p id={errorId} className="text-red-700">
            {error}
          </p>
        ) : calculating ? (
          <p className="text-slate-500">Calculando H{subscript(draftOrder)} con 60 dígitos…</p>
        ) : pending ? (
          <p className="text-slate-500">Pulsa «Generar» para calcular H{subscript(draftOrder)}.</p>
        ) : (
          <p className="text-slate-500">
            Los cálculos usan 60 dígitos significativos; el formato y los decimales solo cambian la presentación.
          </p>
        )}
      </div>
    </section>
  )
}
