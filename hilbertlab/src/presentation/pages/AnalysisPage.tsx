import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { CircleAlert, Info, TriangleAlert } from 'lucide-react'
import type { PrecisionAnalysis } from '../../application/analyze-precision'
import { MAX_APPROX_DECIMALS, MAX_ORDER, MIN_APPROX_DECIMALS, MIN_ORDER } from '../../application/limits'
import { CalculatingBadge } from '../components/controls/CalculatingBadge'
import { NumberSelect } from '../components/controls/NumberSelect'
import { Segmented } from '../components/controls/Segmented'
import { PageHeader } from '../components/layout/PageHeader'
import { Tex } from '../components/math/Tex'
import { MatrixTable } from '../components/matrix/MatrixTable'
import { formatDecimalTex, formatFixedMatrix, formatMatrix, formatSignificantTex, subscript } from '../format'
import { usePrecisionAnalysis } from '../hooks/usePrecisionAnalysis'
import { useSettings, type ApproximationMode } from '../state/settings'

const MODES: { id: ApproximationMode; label: string }[] = [
  { id: 'round', label: 'Redondeo' },
  { id: 'truncate', label: 'Truncamiento' },
]

type MatrixView = 'approx' | 'refInverse' | 'approxInverse'

const MATRIX_VIEWS: { id: MatrixView; label: string }[] = [
  { id: 'approx', label: 'Ĥ' },
  { id: 'refInverse', label: 'H⁻¹' },
  { id: 'approxInverse', label: 'Ĥ⁻¹' },
]

const percentTex = (value: PrecisionAnalysis['inputRelativeErrorPercent']) =>
  `${formatSignificantTex(value, 4)}\\,\\%`

function StatTile({ label, value, caption }: { label: string; value: ReactNode; caption: ReactNode }) {
  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white px-4 py-4">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-2 text-2xl text-blue-950">{value}</p>
      <p className="mt-auto pt-2 text-xs text-slate-500">{caption}</p>
    </div>
  )
}

const NOT_AVAILABLE = <span className="text-lg text-slate-500">No disponible</span>

function Diagnosis({ analysis }: { analysis: PrecisionAnalysis }) {
  const { order, decimals, mode } = analysis
  const action = mode === 'round' ? 'Redondear' : 'Truncar'
  const H = `H_{${order}}`

  if (analysis.inputRelativeErrorPercent.isZero()) {
    return (
      <p>
        Las entradas de H{subscript(order)} no cambian al aproximarlas a {decimals} decimales, así que los resultados
        de Ĥ coinciden con los de la referencia.
      </p>
    )
  }

  if (analysis.singular) {
    return (
      <p>
        {action} las entradas a {decimals} {decimals === 1 ? 'decimal' : 'decimales'} vuelve dependientes las filas
        de Ĥ: su determinante exacto es cero y no tiene inversa, aunque <Tex math={H} /> sí es invertible en
        aritmética exacta. Un cambio de solo <Tex math={percentTex(analysis.inputRelativeErrorPercent)} /> en los
        datos basta para perder la invertibilidad.
      </p>
    )
  }

  if (!analysis.reliable || !analysis.inverseRelativeErrorPercent || !analysis.amplification) {
    return <p>La inversión de Ĥ no es fiable con la precisión disponible; consulta las advertencias.</p>
  }

  const useless = analysis.inverseRelativeErrorPercent.greaterThanOrEqualTo(50)
  return (
    <p>
      {action} las entradas a {decimals} {decimals === 1 ? 'decimal' : 'decimales'} cambia los datos un{' '}
      <Tex math={percentTex(analysis.inputRelativeErrorPercent)} />, pero la inversa cambia un{' '}
      <Tex math={percentTex(analysis.inverseRelativeErrorPercent)} />: el error relativo se amplifica unas{' '}
      <Tex math={formatSignificantTex(analysis.amplification, 3)} /> veces.{' '}
      {useless && 'La inversa de Ĥ ya no se parece a la de H: con esta aproximación el resultado no sirve. '}
      El número de condición <Tex math={String.raw`\kappa_\infty(${H})`} /> mide esa sensibilidad.
    </p>
  )
}

function ComparisonTable({ analysis, decimals }: { analysis: PrecisionAnalysis; decimals: number }) {
  const { reference: ref, approximate: approx } = analysis
  const value = (v: typeof ref.residual, digits = 6) => (v ? <Tex math={formatSignificantTex(v, digits)} /> : 'No disponible')
  const rows: [ReactNode, ReactNode, ReactNode][] = [
    [
      'Determinante',
      <Tex key="ref" math={formatDecimalTex(ref.determinant.value, decimals)} />,
      <Tex
        key="approx"
        math={formatDecimalTex(analysis.singular ? analysis.approximateExactDeterminant : approx.determinant.value, decimals)}
      />,
    ],
    [<>Número de condición <Tex math={String.raw`\kappa_\infty`} /></>, value(ref.conditionNumber), value(approx.conditionNumber)],
    [
      <>Residuo <Tex math={String.raw`\lVert A A^{-1} - I \rVert_\infty`} /></>,
      value(ref.residual, 3),
      value(approx.residual, 3),
    ],
    ['Precisión de trabajo', '60 dígitos', `${analysis.workingPrecision} dígitos`],
  ]

  // En pantallas estrechas cada fila se apila y cada valor lleva el nombre de su columna,
  // para que ninguna columna quede oculta tras un desplazamiento horizontal.
  const rowClass = 'border-t border-slate-100 max-sm:grid max-sm:py-2'
  const headClass = 'px-4 py-2 text-left font-normal text-slate-700 max-sm:pb-1 max-sm:font-medium'
  const cellClass =
    'whitespace-nowrap px-4 py-2 text-right tabular-nums max-sm:flex max-sm:justify-between max-sm:gap-4 max-sm:py-0.5 max-sm:before:text-slate-500 max-sm:before:content-[attr(data-label)]'

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Comparación entre la matriz de referencia y la aproximada</caption>
        <thead className="max-sm:hidden">
          <tr className="bg-slate-50 text-left text-slate-600">
            <th scope="col" className="px-4 py-2 font-medium">Magnitud</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">H (referencia)</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Ĥ (aproximada)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, refValue, approxValue], index) => (
            <tr key={index} className={rowClass}>
              <th scope="row" className={headClass}>{label}</th>
              <td data-label="H" className={cellClass}>{refValue}</td>
              <td data-label="Ĥ" className={cellClass}>{approxValue}</td>
            </tr>
          ))}
          <tr className={`${rowClass} border-slate-200`}>
            <th scope="row" className={headClass}>
              Error absoluto del determinante <Tex math={String.raw`e_a = |\hat d - d|`} />
            </th>
            <td colSpan={2} data-label="" className={cellClass}>
              <Tex math={formatSignificantTex(analysis.determinantAbsoluteError, 6)} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function AnalysisPage() {
  const { order, setOrder, approxMode, setApproxMode, approxDecimals, setApproxDecimals, displayDecimals } = useSettings()
  const params = useMemo(() => ({ order, decimals: approxDecimals, mode: approxMode }), [order, approxDecimals, approxMode])
  // Mientras se calcula una combinación nueva se mantiene visible la anterior y la interfaz responde.
  const deferred = useDeferredValue(params)
  const stale = deferred !== params
  const result = usePrecisionAnalysis(deferred.order, deferred.decimals, deferred.mode)
  const [view, setView] = useState<MatrixView>('approx')

  return (
    <>
      <PageHeader
        title="Análisis numérico"
        description="Compara la matriz de referencia H con Ĥ, cuyas entradas se redondean o truncan, y mide cuánto cambian el determinante y la inversa."
      />

      <section aria-label="Parámetros del experimento" className="mb-8 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <NumberSelect label="Orden N" min={MIN_ORDER} max={MAX_ORDER} value={order} onChange={setOrder} />
          <Segmented legend="Aproximación" options={MODES} value={approxMode} onChange={setApproxMode} />
          <NumberSelect
            label="Decimales de Ĥ"
            min={MIN_APPROX_DECIMALS}
            max={MAX_APPROX_DECIMALS}
            value={approxDecimals}
            onChange={setApproxDecimals}
          />
          <CalculatingBadge active={stale} />
        </div>
        <p className="mt-3 text-sm text-slate-500">
          H se genera con 60 dígitos; Ĥ aproxima cada entrada de H. Ambas se procesan con el mismo motor, así que las
          diferencias se deben solo a la aproximación de los datos.
        </p>
      </section>

      {!result.ok ? (
        <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-900">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {result.error}
        </p>
      ) : (
        <div className={`space-y-8 transition-opacity ${stale ? 'opacity-60' : ''}`}>
          {result.value.warnings.length > 0 && (
            <ul className="space-y-2">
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

          <section aria-labelledby="metricas">
            <h2 id="metricas" className="mb-3 text-lg font-semibold text-blue-950">
              Métricas
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatTile
                label="Perturbación de los datos"
                value={<Tex math={percentTex(result.value.inputRelativeErrorPercent)} />}
                caption={<Tex math={String.raw`\lVert \hat H - H \rVert_\infty / \lVert H \rVert_\infty`} />}
              />
              <StatTile
                label="Error del determinante"
                value={<Tex math={percentTex(result.value.determinantRelativeErrorPercent)} />}
                caption={<Tex math={String.raw`|\det \hat H - \det H| \,/\, |\det H|`} />}
              />
              <StatTile
                label="Error de la inversa"
                value={
                  result.value.inverseRelativeErrorPercent ? (
                    <Tex math={percentTex(result.value.inverseRelativeErrorPercent)} />
                  ) : (
                    NOT_AVAILABLE
                  )
                }
                caption={<Tex math={String.raw`\lVert \hat H^{-1} - H^{-1} \rVert_\infty / \lVert H^{-1} \rVert_\infty`} />}
              />
              <StatTile
                label={`Número de condición κ∞(H${subscript(result.value.order)})`}
                value={
                  result.value.reference.conditionNumber ? (
                    <Tex math={formatSignificantTex(result.value.reference.conditionNumber, 5)} />
                  ) : (
                    NOT_AVAILABLE
                  )
                }
                caption={`log₁₀ κ∞ ≈ ${result.value.digitsAtRisk.toFixed(1)} dígitos que pueden perderse`}
              />
            </div>
          </section>

          <section aria-labelledby="diagnostico">
            <h2 id="diagnostico" className="mb-3 text-lg font-semibold text-blue-950">
              Diagnóstico
            </h2>
            <div className="space-y-3 rounded-lg border border-slate-200 bg-white px-5 py-4 text-slate-700">
              <Diagnosis analysis={result.value} />
              <p className="flex items-start gap-2 text-sm text-slate-600">
                <Info className="mt-0.5 size-4 shrink-0 text-blue-900" aria-hidden="true" />
                <span>
                  <Tex math={String.raw`\kappa_\infty(H) = \lVert H \rVert_\infty \lVert H^{-1} \rVert_\infty`} /> indica
                  cuánto puede amplificarse un error relativo pequeño en los datos: con{' '}
                  <Tex math={String.raw`\kappa_\infty \approx 10^{k}`} /> pueden perderse hasta unos k dígitos
                  correctos. Es una cota de sensibilidad, no una predicción exacta del error. Un determinante pequeño no
                  basta para afirmar que una matriz está mal condicionada.
                </span>
              </p>
            </div>
          </section>

          <section aria-labelledby="comparacion">
            <h2 id="comparacion" className="mb-3 text-lg font-semibold text-blue-950">
              Comparación
            </h2>
            <ComparisonTable analysis={result.value} decimals={displayDecimals} />
            <p className="mt-2 text-sm text-slate-500">
              Cada residuo mide la inversa de una matriz respecto a esa misma matriz. Un residuo pequeño de Ĥ⁻¹ no
              garantiza que se parezca a H⁻¹ cuando los datos se modificaron.
            </p>
          </section>

          <section aria-labelledby="matrices">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-4">
              <h2 id="matrices" className="text-lg font-semibold text-blue-950">
                Matrices
              </h2>
              <Segmented legend="Mostrar" options={MATRIX_VIEWS} value={view} onChange={setView} />
            </div>
            <MatrixPanel analysis={result.value} view={view} decimals={displayDecimals} />
          </section>
        </div>
      )}
    </>
  )
}

function MatrixPanel({ analysis, view, decimals }: { analysis: PrecisionAnalysis; view: MatrixView; decimals: number }) {
  const n = subscript(analysis.order)
  if (view === 'approx') {
    return (
      <>
        <MatrixTable
          label={`Matriz aproximada Ĥ${n}`}
          cells={formatFixedMatrix(analysis.approximate.original, analysis.decimals)}
          diagonal
        />
        <p className="mt-2 text-sm text-slate-500">
          Entradas de H{n} {analysis.mode === 'round' ? 'redondeadas' : 'truncadas'} a {analysis.decimals}{' '}
          {analysis.decimals === 1 ? 'decimal' : 'decimales'}.
        </p>
      </>
    )
  }
  const matrix = view === 'refInverse' ? analysis.reference.inverse : analysis.approximate.inverse
  if (!matrix) {
    return (
      <p className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        No disponible: {analysis.singular ? 'Ĥ es singular.' : 'la inversión de Ĥ no es fiable.'}
      </p>
    )
  }
  return (
    <>
      <MatrixTable label={view === 'refInverse' ? `Inversa de H${n}` : `Inversa de Ĥ${n}`} cells={formatMatrix(matrix, decimals)} />
      <p className="mt-2 text-sm text-slate-500">{decimals} decimales mostrados (se cambian en la calculadora).</p>
    </>
  )
}
