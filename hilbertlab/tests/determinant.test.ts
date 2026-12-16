import { describe, expect, it } from 'vitest'
import { createDecimal } from '../src/domain/decimal'
import { determinant, determinantDetailed } from '../src/domain/determinant'
import { generateHilbert, hilbertDeterminantReference } from '../src/domain/hilbert'
import { MatrixError } from '../src/domain/matrix.types'
import { TOLERANCE, m, relativeError } from './helpers'

describe('determinante de Hilbert N=1–4 (CP-02)', () => {
  it.each([
    [1, '1'],
    [2, '12'],
    [3, '2160'],
    [4, '6048000'],
  ])('det(H%i) = 1/%s', (n, denominator) => {
    const det = determinant(generateHilbert(n))
    const expected = generateHilbert(1)[0][0].dividedBy(denominator)
    expect(relativeError(det, expected).lessThanOrEqualTo(TOLERANCE)).toBe(true)
  })
})

describe('determinante de Hilbert N=5–10 (CP-03)', () => {
  it.each([5, 6, 7, 8, 9, 10])('det(H%i) coincide con la fórmula de factoriales', (n) => {
    const det = determinant(generateHilbert(n))
    const expected = hilbertDeterminantReference(n)
    expect(det.isPositive()).toBe(true)
    expect(relativeError(det, expected).lessThanOrEqualTo(TOLERANCE)).toBe(true)
  })

  it('det(H₁₀) es del orden de 10⁻⁵³ y no se redondea a cero', () => {
    const det = determinant(generateHilbert(10))
    expect(det.isZero()).toBe(false)
    expect(det.toExponential(2)).toBe('2.16e-53')
  })

  it('no marca pivotes sospechosos en la matriz original', () => {
    for (let n = 1; n <= 10; n++) {
      const result = determinantDetailed(generateHilbert(n))
      expect(result.smallPivot).toBe(false)
      expect(result.zeroPivot).toBe(false)
      expect(result.pivots).toHaveLength(n)
    }
  })

  it('respeta la precisión de los datos de entrada (100 dígitos)', () => {
    const Dec100 = createDecimal(100)
    const det = determinant(generateHilbert(8, Dec100))
    const expected = hilbertDeterminantReference(8, Dec100)
    expect(relativeError(det, expected).lessThanOrEqualTo(new Dec100('1e-60'))).toBe(true)
  })
})

describe('pivoteo parcial (CP-04)', () => {
  it('un intercambio cambia el signo: det([[0, 1], [1, 0]]) = −1', () => {
    const result = determinantDetailed(m([[0, 1], [1, 0]]))
    expect(result.swaps).toBe(1)
    expect(result.value.toString()).toBe('-1')
  })

  it('elige el pivote de mayor magnitud: det([[1, 2], [3, 4]]) = −2', () => {
    const result = determinantDetailed(m([[1, 2], [3, 4]]))
    expect(result.swaps).toBe(1)
    expect(result.pivots[0].toString()).toBe('3')
    expect(result.value.toDecimalPlaces(50).toString()).toBe('-2')
  })

  it('matriz general 3 × 3', () => {
    const det = determinant(m([[2, -3, 1], [2, 0, -1], [1, 4, 5]]))
    expect(det.toDecimalPlaces(50).toString()).toBe('49')
  })
})

describe('matriz singular simple (CP-05)', () => {
  it('det([[1, 2], [2, 4]]) = 0 y se detecta el pivote cero', () => {
    const result = determinantDetailed(m([[1, 2], [2, 4]]))
    expect(result.value.isZero()).toBe(true)
    expect(result.zeroPivot).toBe(true)
  })

  it('una columna de ceros da determinante 0', () => {
    expect(determinant(m([[0, 1, 2], [0, 3, 4], [0, 5, 6]])).isZero()).toBe(true)
  })
})

describe('casos límite', () => {
  it('la matriz vacía tiene determinante 1', () => {
    expect(determinant([]).toString()).toBe('1')
  })

  it('rechaza matrices no cuadradas', () => {
    expect(() => determinant(m([[1, 2, 3], [4, 5, 6]]))).toThrow(MatrixError)
  })
})
