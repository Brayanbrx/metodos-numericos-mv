import type Decimal from 'decimal.js'
import { adjugate, cofactorMatrix } from './cofactors'
import { decimalConstructorOf } from './decimal'
import { determinant } from './determinant'
import { MatrixError, type Matrix, type ReadonlyMatrix } from './matrix.types'
import { assertSquare, identity, infinityNorm, multiply, subtract } from './operations'

/** Resultados ya calculados que la inversa puede reutilizar. */
export interface InverseParts {
  determinant: Decimal
  adjugate: ReadonlyMatrix
}

export type InverseResult =
  | { ok: true; inverse: Matrix }
  | { ok: false; reason: 'singular' }

/**
 * Inversa por el método de la adjunta: A⁻¹ = adj(A) / det(A), con det(A) ≠ 0 (plan, sección 6.6).
 * O(n⁵) si hay que calcular los cofactores; se pueden pasar `parts` para reutilizarlos.
 * Si el determinante calculado es exactamente cero, devuelve un resultado controlado en vez de dividir.
 */
export function inverse(matrix: ReadonlyMatrix, parts?: InverseParts): InverseResult {
  const n = assertSquare(matrix)
  const det = parts?.determinant ?? determinant(matrix)
  if (det.isZero()) return { ok: false, reason: 'singular' }

  const adj = parts?.adjugate ?? adjugate(cofactorMatrix(matrix))
  if (adj.length !== n) {
    throw new MatrixError('DIMENSION_MISMATCH', 'La adjunta no tiene el mismo orden que la matriz.')
  }
  return { ok: true, inverse: adj.map((row) => row.map((value) => value.dividedBy(det))) }
}

export interface InverseCheck {
  /** P = A · A⁻¹ calculado, sin forzar entradas a 0 o 1. */
  product: Matrix
  /** E = P − I */
  difference: Matrix
  /** r = ‖A · A⁻¹ − I‖∞ */
  residual: Decimal
}

/** Comprueba una inversa calculada multiplicándola por la matriz original (plan, sección 6.7). */
export function checkInverse(matrix: ReadonlyMatrix, inv: ReadonlyMatrix): InverseCheck {
  const n = assertSquare(matrix)
  const product = multiply(matrix, inv)
  const difference = subtract(product, identity(n, decimalConstructorOf(matrix)))
  return { product, difference, residual: infinityNorm(difference) }
}
