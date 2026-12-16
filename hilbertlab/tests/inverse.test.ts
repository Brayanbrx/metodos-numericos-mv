import { describe, expect, it } from 'vitest'
import { adjugate, cofactorMatrix, cofactorsFromMinors, minorMatrix } from '../src/domain/cofactors'
import { determinant } from '../src/domain/determinant'
import { generateHilbert, hilbertInverseReference } from '../src/domain/hilbert'
import { checkInverse, inverse } from '../src/domain/inverse'
import { infinityNorm, transpose } from '../src/domain/operations'
import { TOLERANCE, m, matrixRelativeError, str } from './helpers'

describe('menores y cofactores (CP-07)', () => {
  it('N=1: el menor es el determinante de la matriz vacía', () => {
    const a = m([[5]])
    expect(str(minorMatrix(a))).toEqual([['1']])
    expect(str(cofactorMatrix(a))).toEqual([['1']])
  })

  it('N=2: menores y patrón de signos', () => {
    const a = m([[1, 2], [3, 4]])
    const minors = minorMatrix(a)
    expect(str(minors)).toEqual([
      ['4', '3'],
      ['2', '1'],
    ])
    expect(str(cofactorsFromMinors(minors))).toEqual([
      ['4', '-3'],
      ['-2', '1'],
    ])
  })

  it('N=3: cofactores de una matriz general', () => {
    const cofactors = cofactorMatrix(m([[1, 2, 3], [0, 1, 4], [5, 6, 0]]))
    expect(cofactors.map((row) => row.map((v) => v.toDecimalPlaces(40).toString()))).toEqual([
      ['-24', '20', '-5'],
      ['18', '-15', '4'],
      ['5', '-4', '1'],
    ])
  })
})

describe('adjunta (CP-08)', () => {
  it('es la transpuesta de los cofactores', () => {
    const cofactors = cofactorMatrix(m([[1, 2], [3, 4]]))
    const adj = adjugate(cofactors)
    expect(str(adj)).toEqual(str(transpose(cofactors)))
    expect(str(adj)).toEqual([
      ['4', '-2'],
      ['-3', '1'],
    ])
  })
})

describe('inversa por la adjunta (CP-09)', () => {
  it('inversa de una matriz general 2 × 2', () => {
    const result = inverse(m([[4, 7], [2, 6]]))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.inverse.map((row) => row.map((v) => v.toDecimalPlaces(40).toString()))).toEqual([
      ['0.6', '-0.7'],
      ['-0.2', '0.4'],
    ])
  })

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])('Hₙ⁻¹ con N=%i coincide con la fórmula exacta', (n) => {
    const result = inverse(generateHilbert(n))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const error = matrixRelativeError(result.inverse, hilbertInverseReference(n))
    expect(error.lessThanOrEqualTo(TOLERANCE)).toBe(true)
  })

  it('H₄⁻¹ redondeada a enteros es la del plan (sección 13.1)', () => {
    const result = inverse(generateHilbert(4))
    if (!result.ok) throw new Error('H₄ debe ser invertible')
    expect(result.inverse.map((row) => row.map((v) => v.toDecimalPlaces(0).toString()))).toEqual([
      ['16', '-120', '240', '-140'],
      ['-120', '1200', '-2700', '1680'],
      ['240', '-2700', '6480', '-4200'],
      ['-140', '1680', '-4200', '2800'],
    ])
  })

  it('reutiliza el determinante y la adjunta ya calculados', () => {
    const h = generateHilbert(5)
    const parts = { determinant: determinant(h), adjugate: adjugate(cofactorMatrix(h)) }
    const reused = inverse(h, parts)
    const direct = inverse(h)
    if (!reused.ok || !direct.ok) throw new Error('H₅ debe ser invertible')
    expect(str(reused.inverse)).toEqual(str(direct.inverse))
  })

  it('una matriz singular no tiene inversa (CP-05)', () => {
    expect(inverse(m([[1, 2], [2, 4]]))).toEqual({ ok: false, reason: 'singular' })
    expect(inverse(m([[0]]))).toEqual({ ok: false, reason: 'singular' })
  })
})

describe('comprobación de la inversa (CP-10)', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])('‖Hₙ·Hₙ⁻¹ − I‖∞ ≤ 10⁻²⁰ con N=%i', (n) => {
    const h = generateHilbert(n)
    const result = inverse(h)
    if (!result.ok) throw new Error('Hₙ debe ser invertible')
    const check = checkInverse(h, result.inverse)
    expect(check.product).toHaveLength(n)
    expect(check.difference).toHaveLength(n)
    expect(check.residual.isNegative()).toBe(false)
    expect(check.residual.lessThanOrEqualTo(TOLERANCE)).toBe(true)
  })

  it('no fuerza las entradas del producto a 0 o 1', () => {
    const h = generateHilbert(3)
    const result = inverse(h)
    if (!result.ok) throw new Error('H₃ debe ser invertible')
    const { product } = checkInverse(h, result.inverse)
    expect(product[0][0].minus(1).abs().lessThan('1e-50')).toBe(true)
  })

  it('‖H₄‖∞ · ‖H₄⁻¹‖∞ = 28 375 (dato de referencia para CP-11)', () => {
    const h = generateHilbert(4)
    const result = inverse(h)
    if (!result.ok) throw new Error('H₄ debe ser invertible')
    const kappa = infinityNorm(h).times(infinityNorm(result.inverse))
    expect(kappa.toDecimalPlaces(30).toString()).toBe('28375')
  })
})
