import { determinant } from './determinant'
import type { Matrix, ReadonlyMatrix } from './matrix.types'
import { assertSquare, submatrix, transpose } from './operations'

/**
 * Matriz de menores: Mᵢⱼ = det de la submatriz sin la fila i ni la columna j.
 * Cada menor se calcula por eliminación gaussiana: O(n⁵) para la matriz completa.
 * Para n = 1 el único menor es el determinante de la matriz vacía, que vale 1.
 */
export function minorMatrix(matrix: ReadonlyMatrix): Matrix {
  const n = assertSquare(matrix)
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => determinant(submatrix(matrix, i, j))),
  )
}

/** Signo del cofactor: positivo cuando i + j es par (igual con índices desde 0 o desde 1). */
export function cofactorSign(i: number, j: number): 1 | -1 {
  return (i + j) % 2 === 0 ? 1 : -1
}

/** Cofactores a partir de los menores ya calculados: Cᵢⱼ = (−1)ⁱ⁺ʲ Mᵢⱼ. O(n²). */
export function cofactorsFromMinors(minors: ReadonlyMatrix): Matrix {
  assertSquare(minors)
  return minors.map((row, i) => row.map((value, j) => (cofactorSign(i, j) === 1 ? value : value.negated())))
}

/** Matriz de cofactores calculada desde la matriz original. */
export function cofactorMatrix(matrix: ReadonlyMatrix): Matrix {
  return cofactorsFromMinors(minorMatrix(matrix))
}

/** Adjunta: transpuesta de la matriz de cofactores, adj(A) = Cᵀ. O(n²). */
export function adjugate(cofactors: ReadonlyMatrix): Matrix {
  assertSquare(cofactors)
  return transpose(cofactors)
}
