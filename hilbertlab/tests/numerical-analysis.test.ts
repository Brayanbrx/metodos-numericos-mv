import { describe, expect, it } from 'vitest'
import { RefDecimal } from '../src/domain/decimal'
import { determinant, exactIntegerDeterminant } from '../src/domain/determinant'
import { generateHilbert } from '../src/domain/hilbert'
import { inverse } from '../src/domain/inverse'
import { MatrixError, type ApproximationMode } from '../src/domain/matrix.types'
import {
  approximateHilbertScaled,
  approximateMatrix,
  approximateValue,
  conditionNumber,
  matrixRelativeError,
  relativeError,
  validateApproxDecimals,
} from '../src/domain/numerical-analysis'
import { m, str } from './helpers'

const d = (value: string | number) => new RefDecimal(value)

describe('redondeo y truncamiento (CP-12)', () => {
  it('2/3 a 4 decimales: 0.6667 por redondeo y 0.6666 por truncamiento', () => {
    const twoThirds = d(2).dividedBy(3)
    expect(approximateValue(twoThirds, 4, 'round').toString()).toBe('0.6667')
    expect(approximateValue(twoThirds, 4, 'truncate').toString()).toBe('0.6666')
  })

  it('el empate se redondea alejándose de cero; el truncamiento va hacia cero', () => {
    expect(approximateValue(d('0.125'), 2, 'round').toString()).toBe('0.13')
    expect(approximateValue(d('0.125'), 2, 'truncate').toString()).toBe('0.12')
    expect(approximateValue(d('-0.125'), 2, 'round').toString()).toBe('-0.13')
    expect(approximateValue(d('-0.125'), 2, 'truncate').toString()).toBe('-0.12')
  })

  it('aproxima cada elemento sin modificar la matriz original', () => {
    const h = generateHilbert(3)
    const snapshot = str(h)
    expect(str(approximateMatrix(h, 2, 'truncate'))).toEqual([
      ['1', '0.5', '0.33'],
      ['0.5', '0.33', '0.25'],
      ['0.33', '0.25', '0.2'],
    ])
    expect(str(h)).toEqual(snapshot)
  })

  it.each([0, 13, -1, 2.5, Number.NaN])('rechaza %s decimales', (p) => {
    expect(() => validateApproxDecimals(p)).toThrow(MatrixError)
  })

  it('la versión decimal coincide con la versión entera exacta para todo N, p y modo', () => {
    for (const mode of ['round', 'truncate'] as ApproximationMode[]) {
      for (let n = 1; n <= 10; n++) {
        const h = generateHilbert(n)
        for (let p = 1; p <= 12; p++) {
          const decimal = approximateMatrix(h, p, mode)
          const scaled = approximateHilbertScaled(n, p, mode)
          const fromIntegers = scaled.map((row) => row.map((k) => d(k.toString()).dividedBy(d(10).pow(p))))
          expect(str(decimal)).toEqual(str(fromIntegers))
        }
      }
    }
  })
})

describe('determinante exacto de Bareiss', () => {
  it('coincide con casos conocidos', () => {
    expect(exactIntegerDeterminant([[2n, -3n, 1n], [2n, 0n, -1n], [1n, 4n, 5n]])).toBe(49n)
    expect(exactIntegerDeterminant([[0n, 1n], [1n, 0n]])).toBe(-1n)
    expect(exactIntegerDeterminant([[7n]])).toBe(7n)
    expect(exactIntegerDeterminant([])).toBe(1n)
  })

  it('detecta singularidad exacta', () => {
    expect(exactIntegerDeterminant([[1n, 2n], [2n, 4n]])).toBe(0n)
    expect(exactIntegerDeterminant([[0n, 1n], [0n, 2n]])).toBe(0n)
  })

  it('intercambia filas cuando aparece un pivote cero a mitad de la eliminación', () => {
    expect(exactIntegerDeterminant([[1n, 2n, 3n], [2n, 4n, 5n], [3n, 5n, 6n]])).toBe(-1n)
  })

  it('concuerda con la eliminación decimal sobre Ĥ₄ escalada', () => {
    const scaled = approximateHilbertScaled(4, 4, 'round')
    const exact = d(exactIntegerDeterminant(scaled).toString()).dividedBy(d(10).pow(16))
    const decimal = determinant(approximateMatrix(generateHilbert(4), 4, 'round'))
    expect(relativeError(decimal, exact).lessThan('1e-40')).toBe(true)
  })

  it('rechaza matrices no cuadradas', () => {
    expect(() => exactIntegerDeterminant([[1n, 2n]])).toThrow(MatrixError)
  })
})

describe('número de condición (CP-11)', () => {
  it('κ∞(H₄) = 28 375', () => {
    const h = generateHilbert(4)
    const inv = inverse(h)
    if (!inv.ok) throw new Error('H₄ debe ser invertible')
    expect(conditionNumber(h, inv.inverse).toDecimalPlaces(30).toString()).toBe('28375')
  })

  it('κ∞(I) = 1', () => {
    const identity = m([[1, 0], [0, 1]])
    expect(conditionNumber(identity, identity).toString()).toBe('1')
  })

  it('crece rápidamente con N', () => {
    let previous = d(0)
    for (let n = 1; n <= 10; n++) {
      const h = generateHilbert(n)
      const inv = inverse(h)
      if (!inv.ok) throw new Error('Hₙ debe ser invertible')
      const kappa = conditionNumber(h, inv.inverse)
      expect(kappa.greaterThan(previous)).toBe(true)
      previous = kappa
    }
    expect(previous.greaterThan('1e13')).toBe(true)
  })
})

describe('errores (CP-13)', () => {
  it('error relativo escalar', () => {
    expect(relativeError(d('1.1'), d(1)).toString()).toBe('0.1')
    expect(relativeError(d('0.9'), d(1)).toString()).toBe('0.1')
    expect(relativeError(d(5), d(5)).toString()).toBe('0')
  })

  it('error relativo matricial en norma infinito', () => {
    expect(matrixRelativeError(m([[1, 2], [3, 5]]), m([[1, 2], [3, 4]])).toString()).toBe('0.142857142857142857142857142857142857142857142857142857142857')
    expect(matrixRelativeError(m([[1]]), m([[1]])).toString()).toBe('0')
  })
})
