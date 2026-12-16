import type Decimal from 'decimal.js'
import { adjugate, cofactorsFromMinors, minorMatrix } from '../domain/cofactors'
import { decimalConstructorOf } from '../domain/decimal'
import { determinantDetailed, type DeterminantResult } from '../domain/determinant'
import {
  generateHilbert,
  hilbertDeterminantExact,
  hilbertFractions,
  validateOrder,
} from '../domain/hilbert'
import { checkInverse, inverse } from '../domain/inverse'
import { MatrixError, type Fraction, type Matrix, type ReadonlyMatrix } from '../domain/matrix.types'
import { conditionNumber } from '../domain/numerical-analysis'
import { transpose } from '../domain/operations'

export { DEFAULT_ORDER, MAX_ORDER, MIN_ORDER } from '../domain/limits'

/** Resultados de todas las operaciones de la calculadora sobre una matriz cuadrada. */
export interface OperationsResult {
  original: ReadonlyMatrix
  determinant: DeterminantResult
  transpose: Matrix
  /** La transpuesta coincide elemento a elemento con la original (matriz simétrica). */
  isSymmetric: boolean
  minors: Matrix
  cofactors: Matrix
  adjugate: Matrix
  /** null cuando la matriz es singular. */
  inverse: Matrix | null
  /** P = A · A⁻¹ */
  product: Matrix | null
  /** E = P − I */
  difference: Matrix | null
  /** r = ‖A · A⁻¹ − I‖∞ */
  residual: Decimal | null
  /** κ∞(A) = ‖A‖∞ · ‖A⁻¹‖∞; null sin inversa. */
  conditionNumber: Decimal | null
  warnings: string[]
}

export interface OperationsOptions {
  /**
   * La matriz ya se sabe singular por un cálculo exacto: no se intenta invertir aunque el
   * determinante decimal salga distinto de cero por efecto del redondeo.
   */
  singular?: boolean
}

export interface HilbertReference {
  /** det(Hₙ) exacto por la fórmula de factoriales. */
  determinant: Fraction
  /** |det calculado − det exacto| / |det exacto| */
  determinantRelativeError: Decimal
}

export interface MatrixCalculation extends OperationsResult {
  order: number
  /** Fracciones exactas de Hₙ, obtenidas de los índices. */
  fractions: Fraction[][]
  reference: HilbertReference
}

export type CalculationResult =
  | { ok: true; value: MatrixCalculation }
  | { ok: false; error: string }

/**
 * Calcula determinante, transpuesta, menores, cofactores, adjunta, inversa y su comprobación,
 * reutilizando cada resultado intermedio: los cofactores se calculan una sola vez.
 * Sirve para la matriz de referencia y, en la F3, para la matriz aproximada.
 */
export function calculateOperations(matrix: ReadonlyMatrix, options: OperationsOptions = {}): OperationsResult {
  const det = determinantDetailed(matrix)
  const transposed = transpose(matrix)
  const minors = minorMatrix(matrix)
  const cofactors = cofactorsFromMinors(minors)
  const adj = adjugate(cofactors)
  const inv = options.singular
    ? ({ ok: false, reason: 'singular' } as const)
    : inverse(matrix, { determinant: det.value, adjugate: adj })
  const check = inv.ok ? checkInverse(matrix, inv.inverse) : null

  const warnings: string[] = []
  if (det.smallPivot) {
    warnings.push(
      'La eliminación encontró pivotes muy pequeños respecto a la precisión de trabajo: los resultados pueden no ser fiables.',
    )
  }
  if (!inv.ok) {
    warnings.push('La matriz es singular: no tiene inversa.')
  }

  return {
    original: matrix,
    determinant: det,
    transpose: transposed,
    isSymmetric: transposed.every((row, i) => row.every((value, j) => value.equals(matrix[i][j]))),
    minors,
    cofactors,
    adjugate: adj,
    inverse: inv.ok ? inv.inverse : null,
    product: check?.product ?? null,
    difference: check?.difference ?? null,
    residual: check?.residual ?? null,
    conditionNumber: inv.ok ? conditionNumber(matrix, inv.inverse) : null,
    warnings,
  }
}

/** Mensaje de error para un orden no válido, o null si es aceptable. */
export function validateOrderInput(order: number): string | null {
  try {
    validateOrder(order)
    return null
  } catch (error) {
    if (error instanceof MatrixError) return error.message
    throw error
  }
}

/** Caso de uso de la calculadora: genera Hₙ y calcula todas sus operaciones. */
export function calculateMatrix(order: number): CalculationResult {
  try {
    const original = generateHilbert(order)
    const operations = calculateOperations(original)
    const exact = hilbertDeterminantExact(order)
    const Dec = decimalConstructorOf(original)
    const exactValue = new Dec(exact.numerator.toString()).dividedBy(exact.denominator.toString())

    return {
      ok: true,
      value: {
        ...operations,
        order,
        fractions: hilbertFractions(order),
        reference: {
          determinant: exact,
          determinantRelativeError: operations.determinant.value.minus(exactValue).abs().dividedBy(exactValue),
        },
      },
    }
  } catch (error) {
    if (error instanceof MatrixError) return { ok: false, error: error.message }
    return { ok: false, error: 'Ocurrió un error inesperado durante el cálculo.' }
  }
}
