import { describe, expect, it } from 'vitest'
import { generateHilbert } from '../src/domain/hilbert'
import { MatrixError } from '../src/domain/matrix.types'
import {
  identity,
  infinityNorm,
  multiply,
  scale,
  submatrix,
  subtract,
  transpose,
} from '../src/domain/operations'
import { RefDecimal } from '../src/domain/decimal'
import { m, str } from './helpers'

describe('transpuesta (CP-06)', () => {
  it('Hᵀ = H para N=1–10', () => {
    for (let n = 1; n <= 10; n++) {
      const h = generateHilbert(n)
      expect(str(transpose(h))).toEqual(str(h))
    }
  })

  it('intercambia filas y columnas en una matriz rectangular', () => {
    expect(str(transpose(m([[1, 2, 3], [4, 5, 6]])))).toEqual([
      ['1', '4'],
      ['2', '5'],
      ['3', '6'],
    ])
  })
})

describe('producto matricial', () => {
  it('[[1, 2], [3, 4]] · [[5, 6], [7, 8]] = [[19, 22], [43, 50]]', () => {
    expect(str(multiply(m([[1, 2], [3, 4]]), m([[5, 6], [7, 8]])))).toEqual([
      ['19', '22'],
      ['43', '50'],
    ])
  })

  it('A · I = A', () => {
    const h = generateHilbert(4)
    expect(str(multiply(h, identity(4)))).toEqual(str(h))
  })

  it('producto rectangular 2 × 3 por 3 × 1', () => {
    expect(str(multiply(m([[1, 2, 3], [4, 5, 6]]), m([[1], [0], [-1]])))).toEqual([['-2'], ['-2']])
  })

  it('rechaza dimensiones incompatibles', () => {
    expect(() => multiply(m([[1, 2]]), m([[1, 2]]))).toThrow(MatrixError)
  })
})

describe('identidad, resta y escalar', () => {
  it('identidad 3 × 3', () => {
    expect(str(identity(3))).toEqual([
      ['1', '0', '0'],
      ['0', '1', '0'],
      ['0', '0', '1'],
    ])
  })

  it('resta elemento a elemento', () => {
    expect(str(subtract(m([[5, 4], [3, 2]]), m([[1, 1], [1, 1]])))).toEqual([
      ['4', '3'],
      ['2', '1'],
    ])
    expect(() => subtract(m([[1]]), m([[1, 2]]))).toThrow(MatrixError)
  })

  it('producto por escalar', () => {
    expect(str(scale(m([[1, -2]]), new RefDecimal(3)))).toEqual([['3', '-6']])
  })
})

describe('submatriz', () => {
  it('elimina la fila y la columna indicadas', () => {
    const a = m([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
    expect(str(submatrix(a, 0, 0))).toEqual([
      ['5', '6'],
      ['8', '9'],
    ])
    expect(str(submatrix(a, 1, 2))).toEqual([
      ['1', '2'],
      ['7', '8'],
    ])
  })

  it('la submatriz de una matriz 1 × 1 es vacía', () => {
    expect(submatrix(m([[7]]), 0, 0)).toEqual([])
  })

  it('rechaza posiciones fuera de rango', () => {
    expect(() => submatrix(m([[1, 2], [3, 4]]), 2, 0)).toThrow(MatrixError)
  })
})

describe('norma infinito', () => {
  it('‖[[1, −2], [3, 4]]‖∞ = 7', () => {
    expect(infinityNorm(m([[1, -2], [3, 4]])).toString()).toBe('7')
  })

  it('‖H₄‖∞ = 25/12 (primera fila)', () => {
    const expected = new RefDecimal(25).dividedBy(12)
    expect(infinityNorm(generateHilbert(4)).minus(expected).abs().lessThan('1e-58')).toBe(true)
  })

  it('la norma de la matriz vacía es 0', () => {
    expect(infinityNorm([]).toString()).toBe('0')
  })
})
