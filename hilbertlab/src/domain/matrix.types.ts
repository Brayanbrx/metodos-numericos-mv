import type Decimal from 'decimal.js'

/** Matriz de valores decimales, almacenada por filas. Índices desde 0. */
export type Matrix = Decimal[][]

/** Vista de solo lectura: los algoritmos públicos reciben matrices sin modificarlas. */
export type ReadonlyMatrix = readonly (readonly Decimal[])[]

/** Fracción con numerador y denominador enteros. */
export interface Fraction {
  numerator: bigint
  denominator: bigint
}

/** Aproximación de las entradas: redondeo (ROUND_HALF_UP) o truncamiento (ROUND_DOWN). */
export type ApproximationMode = 'round' | 'truncate'

export type MatrixErrorCode =
  | 'INVALID_ORDER'
  | 'INVALID_DECIMALS'
  | 'NOT_SQUARE'
  | 'DIMENSION_MISMATCH'
  | 'INDEX_OUT_OF_RANGE'

/** Error controlado del dominio por datos de entrada no válidos. */
export class MatrixError extends Error {
  readonly code: MatrixErrorCode

  constructor(code: MatrixErrorCode, message: string) {
    super(message)
    this.name = 'MatrixError'
    this.code = code
  }
}
