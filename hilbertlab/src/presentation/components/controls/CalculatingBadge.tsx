import { LoaderCircle } from 'lucide-react'

/** Indica que los resultados mostrados corresponden a los parámetros anteriores mientras se calculan los nuevos. */
export function CalculatingBadge({ active }: { active: boolean }) {
  return (
    <p role="status" aria-live="polite" className="flex min-h-9 items-center gap-2 self-end text-sm text-slate-500">
      {active && (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Calculando…
        </>
      )}
    </p>
  )
}
