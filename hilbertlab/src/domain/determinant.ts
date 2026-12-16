import type Decimal from 'decimal.js'
import { decimalConstructorOf } from './decimal'
import { MatrixError, type ReadonlyMatrix } from './matrix.types'
import { assertSquare, copyMatrix } from './operations'

/**
 * Dígitos de margen para considerar un pivote "pequeño": se sospecha de un pivote cuyo
 * valor absoluto, relativo a la escala de la matriz, está a menos de este número de
 * dígitos del límite de la precisión de trabajo.
 */
const SMALL_PIVOT_GUARD_DIGITS = 10

export interface DeterminantResult {
  /** det(A) = (−1)ˢ · Πᵢ uᵢᵢ */
  value: Decimal
  /** Número de intercambios de filas (s). */
  swaps: number
  /** Pivotes usados, en orden: la diagonal de U. Vacío si la eliminación se detuvo. */
  pivots: Decimal[]
  /** La eliminación encontró una columna sin pivote distinto de cero. */
  zeroPivot: boolean
  /**
   * Algún pivote es muy pequeño respecto a la escala de la matriz y a la precisión de trabajo.
   * Es un diagnóstico numérico, no una prueba de singularidad.
   */
  smallPivot: boolean
}

/**
 * Determinante por eliminación gaussiana con pivoteo parcial (plan, sección 6.2). O(n³).
 * Trabaja sobre una copia: no modifica la matriz recibida.
 * El determinante de la matriz vacía (orden 0) vale 1; se necesita para los cofactores de 1 × 1.
 */
export function determinantDetailed(matrix: ReadonlyMatrix): DeterminantResult {
  const n = assertSquare(matrix)
  const Dec = decimalConstructorOf(matrix)

  if (n === 0) {
    return { value: new Dec(1), swaps: 0, pivots: [], zeroPivot: false, smallPivot: false }
  }

  const u = copyMatrix(matrix)
  const pivots: Decimal[] = []
  let swaps = 0
  let smallPivot = false

  let scaleMax: Decimal = new Dec(0)
  for (const row of u) for (const value of row) if (value.abs().greaterThan(scaleMax)) scaleMax = value.abs()
  const smallThreshold = scaleMax.times(new Dec(10).pow(SMALL_PIVOT_GUARD_DIGITS - Dec.precision))

  for (let k = 0; k < n; k++) {
    let p = k
    for (let i = k + 1; i < n; i++) {
      if (u[i][k].abs().greaterThan(u[p][k].abs())) p = i
    }

    if (u[p][k].isZero()) {
      return { value: new Dec(0), swaps, pivots: [], zeroPivot: true, smallPivot }
    }

    if (p !== k) {
      ;[u[p], u[k]] = [u[k], u[p]]
      swaps++
    }

    const pivot = u[k][k]
    if (pivot.abs().lessThan(smallThreshold)) smallPivot = true
    pivots.push(pivot)

    for (let i = k + 1; i < n; i++) {
      const factor = u[i][k].dividedBy(pivot)
      u[i][k] = new Dec(0)
      for (let j = k + 1; j < n; j++) {
        u[i][j] = u[i][j].minus(factor.times(u[k][j]))
      }
    }
  }

  let value: Decimal = new Dec(swaps % 2 === 0 ? 1 : -1)
  for (const pivot of pivots) value = value.times(pivot)

  return { value, swaps, pivots, zeroPivot: false, smallPivot }
}

/** Determinante por eliminación gaussiana con pivoteo parcial. */
export function determinant(matrix: ReadonlyMatrix): Decimal {
  return determinantDetailed(matrix).value
}

/**
 * Determinante exacto de una matriz de enteros por eliminación fraccionaria de Bareiss (plan, sección 7.4).
 * Todas las divisiones son exactas, así que el resultado no tiene error de redondeo: sirve para
 * confirmar o descartar la singularidad de una matriz aproximada escalada a enteros. O(n³) operaciones BigInt.
 */
export function exactIntegerDeterminant(matrix: readonly (readonly bigint[])[]): bigint {
  const n = matrix.length
  if (matrix.some((row) => row.length !== n)) {
    throw new MatrixError('NOT_SQUARE', 'La matriz debe ser cuadrada.')
  }
  if (n === 0) return 1n

  const a = matrix.map((row) => [...row])
  let sign = 1n
  let previousPivot = 1n

  for (let k = 0; k < n - 1; k++) {
    if (a[k][k] === 0n) {
      const p = a.findIndex((row, i) => i > k && row[k] !== 0n)
      if (p === -1) return 0n
      ;[a[p], a[k]] = [a[k], a[p]]
      sign = -sign
    }
    for (let i = k + 1; i < n; i++) {
      for (let j = k + 1; j < n; j++) {
        a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / previousPivot
      }
    }
    previousPivot = a[k][k]
  }

  return sign * a[n - 1][n - 1]
}
