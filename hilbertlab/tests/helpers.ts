import type Decimal from 'decimal.js'
import { RefDecimal, type DecimalConstructor } from '../src/domain/decimal'
import type { Matrix, ReadonlyMatrix } from '../src/domain/matrix.types'
import { infinityNorm, subtract } from '../src/domain/operations'

/** Tolerancia inicial del plan (sección 13.2) para la matriz original con 60 dígitos. */
export const TOLERANCE = new RefDecimal('1e-20')

/** Construye una matriz Decimal desde números o cadenas. */
export function m(values: (number | string)[][], Dec: DecimalConstructor = RefDecimal): Matrix {
  return values.map((row) => row.map((value) => new Dec(value)))
}

/** Convierte una matriz a cadenas para compararla con toEqual. */
export function str(matrix: ReadonlyMatrix): string[][] {
  return matrix.map((row) => row.map((value) => value.toString()))
}

/** |a − b| / |b| */
export function relativeError(actual: Decimal, expected: Decimal): Decimal {
  return actual.minus(expected).abs().dividedBy(expected.abs())
}

/** ‖A − B‖∞ / ‖B‖∞ */
export function matrixRelativeError(actual: ReadonlyMatrix, expected: ReadonlyMatrix): Decimal {
  return infinityNorm(subtract(actual, expected)).dividedBy(infinityNorm(expected))
}

/** Congela la matriz y sus filas: cualquier intento de modificarla lanza un error (módulos ES en modo estricto). */
export function freeze(matrix: Matrix): ReadonlyMatrix {
  for (const row of matrix) Object.freeze(row)
  return Object.freeze(matrix)
}
