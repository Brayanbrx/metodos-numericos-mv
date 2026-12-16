import Decimal from 'decimal.js'
import { MAX_APPROX_DECIMALS, MIN_APPROX_DECIMALS } from './limits'
import { validateOrder } from './hilbert'
import { MatrixError, type ApproximationMode, type Matrix, type ReadonlyMatrix } from './matrix.types'
import { infinityNorm, subtract } from './operations'

/** Acepta solamente enteros entre MIN_APPROX_DECIMALS y MAX_APPROX_DECIMALS. */
export function validateApproxDecimals(decimals: number): void {
  if (
    typeof decimals !== 'number' ||
    !Number.isInteger(decimals) ||
    decimals < MIN_APPROX_DECIMALS ||
    decimals > MAX_APPROX_DECIMALS
  ) {
    throw new MatrixError(
      'INVALID_DECIMALS',
      `Los decimales deben ser un entero entre ${MIN_APPROX_DECIMALS} y ${MAX_APPROX_DECIMALS}; se recibió ${String(decimals)}.`,
    )
  }
}

/**
 * Redondeo: al decimal más cercano, con empate alejándose de cero (ROUND_HALF_UP).
 * Truncamiento: se eliminan los dígitos sobrantes hacia cero (ROUND_DOWN). Plan, sección 7.3.
 */
export function approximateValue(value: Decimal, decimals: number, mode: ApproximationMode): Decimal {
  return value.toDecimalPlaces(decimals, mode === 'round' ? Decimal.ROUND_HALF_UP : Decimal.ROUND_DOWN)
}

/** Aproxima cada elemento de la matriz a `decimals` decimales. No modifica la matriz recibida. */
export function approximateMatrix(matrix: ReadonlyMatrix, decimals: number, mode: ApproximationMode): Matrix {
  validateApproxDecimals(decimals)
  return matrix.map((row) => row.map((value) => approximateValue(value, decimals, mode)))
}

/**
 * Matriz de Hilbert aproximada y escalada por 10ᵖ, calculada de forma exacta con enteros
 * a partir de las fracciones 1/d: K = trunc(10ᵖ/d) o redondeo(10ᵖ/d).
 * Ĥ = K / 10ᵖ tiene la misma condición de singularidad que K (plan, sección 7.4).
 */
export function approximateHilbertScaled(n: number, decimals: number, mode: ApproximationMode): bigint[][] {
  validateOrder(n)
  validateApproxDecimals(decimals)
  const scale = 10n ** BigInt(decimals)
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const d = BigInt(i + j + 1)
      // floor(10ᵖ/d + 1/2) redondea con empate hacia arriba; los valores son positivos.
      return mode === 'round' ? (2n * scale + d) / (2n * d) : scale / d
    }),
  )
}

/** Número de condición en norma infinito: κ∞(A) = ‖A‖∞ · ‖A⁻¹‖∞ (plan, sección 7.2). */
export function conditionNumber(matrix: ReadonlyMatrix, inverse: ReadonlyMatrix): Decimal {
  return infinityNorm(matrix).times(infinityNorm(inverse))
}

/** Error relativo |aprox − ref| / |ref|. */
export function relativeError(approximate: Decimal, reference: Decimal): Decimal {
  return approximate.minus(reference).abs().dividedBy(reference.abs())
}

/** Error relativo en norma infinito: ‖Aprox − Ref‖∞ / ‖Ref‖∞. */
export function matrixRelativeError(approximate: ReadonlyMatrix, reference: ReadonlyMatrix): Decimal {
  return infinityNorm(subtract(approximate, reference)).dividedBy(infinityNorm(reference))
}
