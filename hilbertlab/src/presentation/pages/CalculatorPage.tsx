import { useState } from 'react'
import { ChevronRight, CircleAlert, TriangleAlert } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Tex } from '../components/math/Tex'
import { CalculatorControls } from '../components/matrix/CalculatorControls'
import { MatrixTable } from '../components/matrix/MatrixTable'
import { OperationProcedure } from '../components/matrix/OperationProcedure'
import { OperationResult } from '../components/matrix/OperationResult'
import { OPERATIONS, type OperationId } from '../components/matrix/operations'
import { formatFractionMatrix, formatMatrix, subscript } from '../format'
import { useMatrixCalculation } from '../hooks/useMatrixCalculation'
import { useSettings } from '../state/settings'

export function CalculatorPage() {
  const { order, displayFormat, displayDecimals } = useSettings()
  const result = useMatrixCalculation(order)
  const [operation, setOperation] = useState<OperationId>('determinant')
  const [showProcedure, setShowProcedure] = useState(false)

  return (
    <>
      <PageHeader
        title="Calculadora"
        description="Genera la matriz de Hilbert de orden N y calcula sus operaciones matriciales con el procedimiento explicado."
      />

      <CalculatorControls />

      {!result.ok ? (
        <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-900">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {result.error}
        </p>
      ) : (
        <>
          <section aria-labelledby="matriz-original" className="mb-10">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 id="matriz-original" className="text-lg font-semibold text-blue-950">
                Matriz de Hilbert H{subscript(result.value.order)}
              </h2>
              <Tex math={String.raw`H_{ij} = \frac{1}{i+j-1}`} className="text-slate-700" />
            </div>
            <MatrixTable
              label={`Matriz de Hilbert H${subscript(result.value.order)}`}
              cells={
                displayFormat === 'fraction'
                  ? formatFractionMatrix(result.value.fractions)
                  : formatMatrix(result.value.original, displayDecimals)
              }
              diagonal
            />
          </section>

          <section aria-labelledby="operaciones">
            <h2 id="operaciones" className="mb-3 text-lg font-semibold text-blue-950">
              Operaciones
            </h2>
            <div role="group" aria-label="Operación" className="mb-5 flex flex-wrap gap-2">
              {OPERATIONS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={operation === id}
                  onClick={() => setOperation(id)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 ${
                    operation === id
                      ? 'border-blue-950 bg-blue-950 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-blue-900 hover:text-blue-950'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {result.value.warnings.length > 0 && (
              <ul className="mb-5 space-y-2">
                {result.value.warnings.map((warning) => (
                  <li
                    key={warning}
                    className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
                  >
                    <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {warning}
                  </li>
                ))}
              </ul>
            )}

            <OperationResult
              calc={result.value}
              operation={operation}
              format={displayFormat}
              decimals={displayDecimals}
            />

            <details
              open={showProcedure}
              onToggle={(event) => setShowProcedure(event.currentTarget.open)}
              className="group mt-6 rounded-lg border border-slate-200 bg-white"
            >
              <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3 font-medium text-blue-950 [&::-webkit-details-marker]:hidden">
                <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden="true" />
                Procedimiento
              </summary>
              <div className="border-t border-slate-200 px-5 py-4">
                <OperationProcedure calc={result.value} operation={operation} decimals={displayDecimals} />
              </div>
            </details>
          </section>
        </>
      )}
    </>
  )
}
