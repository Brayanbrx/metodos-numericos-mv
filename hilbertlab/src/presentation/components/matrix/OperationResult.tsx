import type { ReactNode } from 'react'
import { CircleCheck, TriangleAlert } from 'lucide-react'
import type { MatrixCalculation } from '../../../application/calculate-matrix'
import { formatDecimalTex, formatFractionMatrix, formatMatrix, fractionTex, subscript } from '../../format'
import type { DisplayFormat } from '../../state/settings'
import { Tex } from '../math/Tex'
import { MatrixTable } from './MatrixTable'
import { exampleCell, type OperationId } from './operations'

interface OperationResultProps {
  calc: MatrixCalculation
  operation: OperationId
  format: DisplayFormat
  decimals: number
}

function Scalar({ math, children }: { math: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
      <Tex math={math} block className="text-lg text-blue-950" />
      {children && <div className="mt-2 text-sm text-slate-600">{children}</div>}
    </div>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-sm text-slate-500">{children}</p>
}

function Unavailable({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

export function OperationResult({ calc, operation, format, decimals }: OperationResultProps) {
  const n = calc.order
  const H = `H${subscript(n)}`
  const highlight = exampleCell(operation, n)
  const decimalNote =
    format === 'fraction' ? <Note>Resultado en decimales ({decimals} decimales mostrados).</Note> : null

  switch (operation) {
    case 'determinant':
      return (
        <Scalar math={String.raw`\det(H_{${n}}) \approx ${formatDecimalTex(calc.determinant.value, decimals)}`}>
          Valor exacto por la fórmula de factoriales: <Tex math={fractionTex(calc.reference.determinant)} />
        </Scalar>
      )

    case 'transpose':
      return (
        <>
          <MatrixTable
            label={`Transpuesta de ${H}`}
            cells={
              format === 'fraction'
                ? formatFractionMatrix(calc.fractions.map((row, i) => row.map((_, j) => calc.fractions[j][i])))
                : formatMatrix(calc.transpose, decimals)
            }
            highlight={highlight}
          />
          {calc.isSymmetric && (
            <p className="mt-3 flex items-center gap-2 text-sm text-emerald-800">
              <CircleCheck className="size-4" aria-hidden="true" />
              {H}ᵀ = {H}: la matriz es simétrica.
            </p>
          )}
        </>
      )

    case 'minors':
      return (
        <>
          <MatrixTable label={`Menores de ${H}`} cells={formatMatrix(calc.minors, decimals)} highlight={highlight} />
          {decimalNote}
        </>
      )

    case 'cofactors':
      return (
        <>
          <MatrixTable label={`Cofactores de ${H}`} cells={formatMatrix(calc.cofactors, decimals)} highlight={highlight} />
          {decimalNote}
        </>
      )

    case 'adjugate':
      return (
        <>
          <MatrixTable label={`Adjunta de ${H}`} cells={formatMatrix(calc.adjugate, decimals)} highlight={highlight} />
          {decimalNote}
        </>
      )

    case 'inverse':
      if (!calc.inverse) return <Unavailable>No disponible: la matriz es singular y no tiene inversa.</Unavailable>
      return (
        <>
          <MatrixTable label={`Inversa de ${H}`} cells={formatMatrix(calc.inverse, decimals)} highlight={highlight} />
          <Note>
            En aritmética exacta las entradas de {H}⁻¹ son enteras. Aquí se muestran las aproximaciones decimales
            obtenidas con 60 dígitos.
          </Note>
        </>
      )

    case 'check':
      if (!calc.product || !calc.difference || !calc.residual) {
        return <Unavailable>No disponible: sin inversa no se puede comprobar el producto.</Unavailable>
      }
      return (
        <div className="space-y-5">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">
              P = {H} · {H}⁻¹ (valores calculados, sin forzar a 0 o 1)
            </h3>
            <MatrixTable label={`Producto ${H} por su inversa`} cells={formatMatrix(calc.product, decimals)} diagonal />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">E = P − I (desviación respecto a la identidad)</h3>
            <MatrixTable label="Diferencia entre el producto y la identidad" cells={formatMatrix(calc.difference, decimals)} />
          </div>
          <Scalar math={String.raw`r = \lVert P - I \rVert_\infty \approx ${formatDecimalTex(calc.residual, Math.min(decimals, 6))}`}>
            Un residuo pequeño indica que la inversa calculada es coherente con {H}; no garantiza por sí solo que
            sea exacta.
          </Scalar>
        </div>
      )
  }
}
