import { describe, expect, it } from 'vitest'
import { MatrixError } from '../src/domain/matrix.types'
import {
  DEFAULT_ORDER,
  binomial,
  factorial,
  generateHilbert,
  hilbertDeterminantExact,
  hilbertFractions,
  hilbertInverseExact,
  validateOrder,
} from '../src/domain/hilbert'

describe('generación de Hilbert (CP-01)', () => {
  it('N=1 es [1]', () => {
    const h = generateHilbert(1)
    expect(h).toHaveLength(1)
    expect(h[0][0].toString()).toBe('1')
  })

  it('N=4 tiene dimensión 4 × 4 y Hᵢⱼ = 1/(i+j−1)', () => {
    const h = generateHilbert(4)
    expect(h).toHaveLength(4)
    for (let i = 0; i < 4; i++) {
      expect(h[i]).toHaveLength(4)
      for (let j = 0; j < 4; j++) {
        expect(h[i][j].times(i + j + 1).toDecimalPlaces(50).toString()).toBe('1')
      }
    }
    expect(h[0][1].toString()).toBe('0.5')
    expect(h[3][3].toString()).toBe('0.142857142857142857142857142857142857142857142857142857142857')
  })

  it('N=10 tiene dimensión 10 × 10, es simétrica y su último elemento es 1/19', () => {
    const h = generateHilbert(10)
    expect(h).toHaveLength(10)
    expect(h.every((row) => row.length === 10)).toBe(true)
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) expect(h[i][j].equals(h[j][i])).toBe(true)
    expect(h[9][9].times(19).toDecimalPlaces(50).toString()).toBe('1')
  })

  it('usa 60 dígitos significativos', () => {
    const third = generateHilbert(3)[0][2]
    expect(third.toString()).toBe('0.' + '3'.repeat(60))
  })

  it('el orden inicial es 4', () => {
    expect(DEFAULT_ORDER).toBe(4)
  })
})

describe('validación del orden (CP-14)', () => {
  it.each([0, -1, -5, 2.5, Number.NaN, 11, 100, Number.POSITIVE_INFINITY])('rechaza %s', (n) => {
    expect(() => validateOrder(n)).toThrow(MatrixError)
    expect(() => generateHilbert(n)).toThrow(MatrixError)
  })

  it('acepta los enteros de 1 a 10', () => {
    for (let n = 1; n <= 10; n++) expect(() => validateOrder(n)).not.toThrow()
  })
})

describe('representación fraccionaria', () => {
  it('se obtiene de los índices', () => {
    const f = hilbertFractions(3)
    expect(f[0][0]).toEqual({ numerator: 1n, denominator: 1n })
    expect(f[1][2]).toEqual({ numerator: 1n, denominator: 4n })
    expect(f[2][2]).toEqual({ numerator: 1n, denominator: 5n })
  })
})

describe('referencias exactas (plan, sección 6.8)', () => {
  it('factorial y binomial', () => {
    expect(factorial(0)).toBe(1n)
    expect(factorial(5)).toBe(120n)
    expect(factorial(19)).toBe(121645100408832000n)
    expect(binomial(5, 2)).toBe(10n)
    expect(binomial(10, 0)).toBe(1n)
    expect(binomial(3, 4)).toBe(0n)
    expect(binomial(3, -1)).toBe(0n)
  })

  it.each([
    [1, 1n],
    [2, 12n],
    [3, 2160n],
    [4, 6048000n],
  ])('det(H%i) = 1/%s', (n, denominator) => {
    expect(hilbertDeterminantExact(n)).toEqual({ numerator: 1n, denominator })
  })

  it('el determinante exacto es el inverso de un entero hasta N=10', () => {
    for (let n = 1; n <= 10; n++) expect(hilbertDeterminantExact(n).numerator).toBe(1n)
  })

  it('la inversa exacta de H₄ coincide con la del plan (sección 13.1)', () => {
    expect(hilbertInverseExact(4)).toEqual([
      [16n, -120n, 240n, -140n],
      [-120n, 1200n, -2700n, 1680n],
      [240n, -2700n, 6480n, -4200n],
      [-140n, 1680n, -4200n, 2800n],
    ])
  })

  it('la inversa exacta de H₂ es [[4, −6], [−6, 12]]', () => {
    expect(hilbertInverseExact(2)).toEqual([
      [4n, -6n],
      [-6n, 12n],
    ])
  })
})
