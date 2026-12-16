import { Suspense, lazy, useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { ChevronRight, CircleAlert } from 'lucide-react'
import { MAX_ORDER, MIN_ORDER } from '../../application/limits'
import { determinantSeries } from '../../application/visualization-data'
import { CalculatingBadge } from '../components/controls/CalculatingBadge'
import { NumberSelect } from '../components/controls/NumberSelect'
import { Segmented } from '../components/controls/Segmented'
import { PageHeader } from '../components/layout/PageHeader'
import { Tex } from '../components/math/Tex'
import { MatrixTable } from '../components/matrix/MatrixTable'
import type { ColorScale, MatrixKind } from '../components/charts/HilbertCharts'
import { toChartMatrix } from '../components/charts/chart-theme'
import {
  formatDecimalTex,
  formatFraction,
  formatMatrix,
  formatSignificantText,
  fractionTex,
  subscript,
} from '../format'
import { useMatrixCalculation } from '../hooks/useMatrixCalculation'
import { useSettings } from '../state/settings'

// Plotly se descarga solo al abrir esta página (plan, sección 4.1).
const charts = () => import('../components/charts/HilbertCharts')
const MatrixHeatmap = lazy(() => charts().then((m) => ({ default: m.MatrixHeatmap })))
const MatrixSurface = lazy(() => charts().then((m) => ({ default: m.MatrixSurface })))
const DeterminantChart = lazy(() => charts().then((m) => ({ default: m.DeterminantChart })))

const KINDS: { id: MatrixKind; label: string }[] = [
  { id: 'original', label: 'H' },
  { id: 'inverse', label: 'H⁻¹' },
]

const SCALES: { id: ColorScale; label: string }[] = [
  { id: 'linear', label: 'Lineal' },
  { id: 'log', label: 'Logarítmica' },
]

/** Mayor orden con el valor escrito dentro de cada celda del mapa de calor. */
const MAX_LABELED = { original: 6, inverse: 5 } as const

function ChartCard({
  title,
  description,
  controls,
  height,
  children,
  table,
}: {
  title: string
  description: ReactNode
  controls?: ReactNode
  height: number
  children: ReactNode
  table: ReactNode
}) {
  return (
    <figure className="rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pt-4">
        <figcaption>
          <h2 className="text-lg font-semibold text-blue-950">{title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">{description}</p>
        </figcaption>
        {controls}
      </div>
      <div className="px-2 pt-2" style={{ minHeight: height }}>
        <Suspense
          fallback={
            <div className="grid place-items-center text-sm text-slate-500" style={{ height }}>
              Cargando gráfico…
            </div>
          }
        >
          {children}
        </Suspense>
      </div>
      <details className="group border-t border-slate-200">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3 text-sm font-medium text-blue-950 [&::-webkit-details-marker]:hidden">
          <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden="true" />
          Ver los datos en tabla
        </summary>
        <div className="px-5 pb-4">{table}</div>
      </details>
    </figure>
  )
}

export function VisualizationPage() {
  const { order, setOrder, displayDecimals } = useSettings()
  const deferredOrder = useDeferredValue(order)
  const result = useMatrixCalculation(deferredOrder)
  const [kind, setKind] = useState<MatrixKind>('original')
  const [scale, setScale] = useState<ColorScale>('linear')
  const series = determinantSeries()

  const matrixData = useMemo(() => {
    if (!result.ok) return null
    const calc = result.value
    const matrix = kind === 'original' ? calc.original : calc.inverse
    if (!matrix) return null
    const decimals = formatMatrix(matrix, displayDecimals)
    const n = calc.order
    return {
      n,
      decimals,
      values: toChartMatrix(matrix),
      // Tooltip: fracción exacta y valor decimal en la matriz original; decimal en la inversa.
      cells:
        kind === 'original'
          ? calc.fractions.map((row, i) => row.map((f, j) => `${formatFraction(f)} ≈ ${decimals[i][j]}`))
          : decimals,
      labels:
        n > MAX_LABELED[kind]
          ? undefined
          : kind === 'original'
            ? calc.fractions.map((row) => row.map(formatFraction))
            : matrix.map((row) => row.map((v) => v.toDecimalPlaces(0).toFixed())),
    }
  }, [result, kind, displayDecimals])

  const name = `H${subscript(deferredOrder)}${kind === 'inverse' ? '⁻¹' : ''}`
  const first = series[0]
  const last = series[series.length - 1]

  return (
    <>
      <PageHeader
        title="Visualización"
        description="Mapa de calor y superficie 3D de la matriz elegida, y la caída del determinante al aumentar el orden."
      />

      <section aria-label="Parámetros" className="mb-8 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <NumberSelect label="Orden N" min={MIN_ORDER} max={MAX_ORDER} value={order} onChange={setOrder} />
          <Segmented legend="Matriz" options={KINDS} value={kind} onChange={setKind} />
          <CalculatingBadge active={deferredOrder !== order} />
        </div>
      </section>

      {!result.ok || !matrixData ? (
        <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-900">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {result.ok ? 'No hay datos para dibujar.' : result.error}
        </p>
      ) : (
        <div className={`space-y-8 transition-opacity ${deferredOrder !== order ? 'opacity-60' : ''}`}>
          <ChartCard
            title={`Mapa de calor de ${name}`}
            description={
              kind === 'original'
                ? 'Cada celda vale 1/(i+j−1): el valor máximo está en la esquina superior izquierda y decrece a lo largo de las antidiagonales.'
                : 'Las entradas de la inversa son enteras, alternan de signo como un tablero de ajedrez y crecen muy rápido con N. Con la escala logarítmica se distinguen todas a la vez.'
            }
            controls={<Segmented legend="Escala de color" options={SCALES} value={scale} onChange={setScale} />}
            height={440}
            table={<MatrixTable label={`Valores de ${name}`} cells={matrixData.decimals} />}
          >
            <MatrixHeatmap
              cells={matrixData.cells}
              values={matrixData.values}
              kind={kind}
              cellLabels={matrixData.labels}
              scale={scale}
            />
          </ChartCard>

          <ChartCard
            title={`Superficie 3D de ${name}`}
            description="X = columna, Y = fila, Z = valor. Arrastra para girarla. Los puntos son los datos reales; la superficie solo los une y no añade información."
            height={520}
            table={<MatrixTable label={`Valores de ${name}`} cells={matrixData.decimals} />}
          >
            <MatrixSurface cells={matrixData.cells} values={matrixData.values} kind={kind} />
          </ChartCard>

          <ChartCard
            title={`det(Hₙ) cae de ${formatSignificantText(first.determinant, 2)} a ${formatSignificantText(last.determinant, 2)} entre N = 1 y N = 10`}
            description={
              <>
                Eje vertical logarítmico: cada marca es una potencia de 10. Valores calculados por eliminación
                gaussiana con 60 dígitos; ninguno se redondea a cero. Se destaca el orden seleccionado.
              </>
            }
            height={400}
            table={
              <div className="w-fit max-w-full overflow-x-auto rounded-lg border border-slate-200">
                <table className="border-collapse text-sm tabular-nums">
                  <caption className="sr-only">Determinante de Hₙ para N = 1 a 10</caption>
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th scope="col" className="px-4 py-2 text-right font-medium">N</th>
                      <th scope="col" className="px-4 py-2 text-right font-medium">det(Hₙ) calculado</th>
                      <th scope="col" className="px-4 py-2 text-right font-medium">Valor exacto</th>
                      <th scope="col" className="px-4 py-2 text-right font-medium">log₁₀ det</th>
                    </tr>
                  </thead>
                  <tbody>
                    {series.map((p) => (
                      <tr key={p.order} className="border-t border-slate-100">
                        <th scope="row" className="px-4 py-1.5 text-right font-normal">{p.order}</th>
                        <td className="px-4 py-1.5 text-right"><Tex math={formatDecimalTex(p.determinant, 6)} /></td>
                        <td className="px-4 py-1.5 text-right"><Tex math={fractionTex(p.exact)} /></td>
                        <td className="px-4 py-1.5 text-right font-mono">{p.log10.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            }
          >
            <DeterminantChart series={series} current={deferredOrder} />
          </ChartCard>
        </div>
      )}
    </>
  )
}
