import type Decimal from 'decimal.js'
import { RefDecimal, decimalConstructorOf, type DecimalConstructor } from './decimal'
import { MatrixError, type Matrix, type ReadonlyMatrix } from './matrix.types'

/** Número de filas y columnas de una matriz rectangular. */
export function dimensions(matrix: ReadonlyMatrix): { rows: number; cols: number } {
  const rows = matrix.length
  const cols = rows === 0 ? 0 : matrix[0].length
  for (const row of matrix) {
    if (row.length !== cols) {
      throw new MatrixError('DIMENSION_MISMATCH', 'Todas las filas deben tener la misma longitud.')
    }
  }
  return { rows, cols }
}

/** Comprueba que la matriz sea cuadrada y devuelve su orden. La matriz vacía tiene orden 0. */
export function assertSquare(matrix: ReadonlyMatrix): number {
  const { rows, cols } = dimensions(matrix)
  if (rows !== cols) {
    throw new MatrixError('NOT_SQUARE', `La matriz debe ser cuadrada; es ${rows} × ${cols}.`)
  }
  return rows
}

/** Copia superficial por filas. Los valores Decimal son inmutables, por lo que basta copiar las filas. */
export function copyMatrix(matrix: ReadonlyMatrix): Matrix {
  return matrix.map((row) => [...row])
}

/** Transpuesta: (Aᵀ)ᵢⱼ = Aⱼᵢ. O(n²). */
export function transpose(matrix: ReadonlyMatrix): Matrix {
  const { rows, cols } = dimensions(matrix)
  return Array.from({ length: cols }, (_, i) => Array.from({ length: rows }, (_, j) => matrix[j][i]))
}

/** Producto matricial: (AB)ᵢⱼ = Σₖ aᵢₖ bₖⱼ. O(n³). */
export function multiply(a: ReadonlyMatrix, b: ReadonlyMatrix): Matrix {
  const da = dimensions(a)
  const db = dimensions(b)
  if (da.cols !== db.rows) {
    throw new MatrixError(
      'DIMENSION_MISMATCH',
      `No se pueden multiplicar matrices ${da.rows} × ${da.cols} y ${db.rows} × ${db.cols}.`,
    )
  }
  const Dec = decimalConstructorOf(a)
  return Array.from({ length: da.rows }, (_, i) =>
    Array.from({ length: db.cols }, (_, j) => {
      let sum: Decimal = new Dec(0)
      for (let k = 0; k < da.cols; k++) {
        sum = sum.plus(a[i][k].times(b[k][j]))
      }
      return sum
    }),
  )
}

/** Diferencia elemento a elemento A − B. */
export function subtract(a: ReadonlyMatrix, b: ReadonlyMatrix): Matrix {
  const da = dimensions(a)
  const db = dimensions(b)
  if (da.rows !== db.rows || da.cols !== db.cols) {
    throw new MatrixError('DIMENSION_MISMATCH', 'Las matrices deben tener las mismas dimensiones.')
  }
  return a.map((row, i) => row.map((value, j) => value.minus(b[i][j])))
}

/** Multiplica cada elemento por un escalar. */
export function scale(matrix: ReadonlyMatrix, scalar: Decimal): Matrix {
  return matrix.map((row) => row.map((value) => value.times(scalar)))
}

/** Matriz identidad de orden n. */
export function identity(n: number, Dec: DecimalConstructor = RefDecimal): Matrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => new Dec(i === j ? 1 : 0)),
  )
}

/** Submatriz obtenida al eliminar la fila `row` y la columna `col` (índices desde 0). */
export function submatrix(matrix: ReadonlyMatrix, row: number, col: number): Matrix {
  const n = assertSquare(matrix)
  if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || col < 0 || row >= n || col >= n) {
    throw new MatrixError('INDEX_OUT_OF_RANGE', `La posición (${row}, ${col}) no existe en una matriz ${n} × ${n}.`)
  }
  return matrix
    .filter((_, i) => i !== row)
    .map((values) => values.filter((_, j) => j !== col))
}

/** Norma infinito: máxima suma absoluta por fila. ‖A‖∞ = maxᵢ Σⱼ |aᵢⱼ|. */
export function infinityNorm(matrix: ReadonlyMatrix): Decimal {
  const Dec = decimalConstructorOf(matrix)
  let max: Decimal = new Dec(0)
  for (const row of matrix) {
    let sum: Decimal = new Dec(0)
    for (const value of row) {
      sum = sum.plus(value.abs())
    }
    if (sum.greaterThan(max)) max = sum
  }
  return max
}
