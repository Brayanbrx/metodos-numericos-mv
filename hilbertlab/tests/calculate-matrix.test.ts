import { describe, expect, it } from 'vitest'
import { calculateMatrix, calculateOperations, validateOrderInput } from '../src/application/calculate-matrix'
import { TOLERANCE, m, str } from './helpers'

describe('caso de uso calculateMatrix', () => {
  it('calcula todas las operaciones de H₄ sin advertencias', () => {
    const result = calculateMatrix(4)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const calc = result.value
    expect(calc.order).toBe(4)
    expect(calc.fractions[3][3]).toEqual({ numerator: 1n, denominator: 7n })
    expect(calc.reference.determinant).toEqual({ numerator: 1n, denominator: 6048000n })
    expect(calc.reference.determinantRelativeError.lessThanOrEqualTo(TOLERANCE)).toBe(true)
    expect(calc.isSymmetric).toBe(true)
    for (const matrix of [calc.transpose, calc.minors, calc.cofactors, calc.adjugate, calc.inverse, calc.product]) {
      expect(matrix).toHaveLength(4)
    }
    expect(calc.residual?.lessThanOrEqualTo(TOLERANCE)).toBe(true)
    expect(calc.warnings).toEqual([])
  })

  it('reutiliza los menores: los cofactores son los menores con signo', () => {
    const result = calculateMatrix(3)
    if (!result.ok) throw new Error('H₃ debe calcularse')
    const { minors, cofactors, adjugate } = result.value
    expect(cofactors[0][1].equals(minors[0][1].negated())).toBe(true)
    expect(adjugate[0][1].equals(cofactors[1][0])).toBe(true)
  })

  it.each([0, 11, 2.5, Number.NaN])('devuelve un error controlado para N = %s', (n) => {
    const result = calculateMatrix(n)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/entero entre 1 y 10/)
  })

  it('valida el orden introducido por el usuario', () => {
    expect(validateOrderInput(4)).toBeNull()
    expect(validateOrderInput(-3)).toMatch(/entero entre 1 y 10/)
  })
})

describe('calculateOperations con una matriz singular (CP-05)', () => {
  it('no calcula inversa ni comprobación y advierte', () => {
    const result = calculateOperations(m([[1, 2], [2, 4]]))
    expect(result.determinant.value.isZero()).toBe(true)
    expect(result.inverse).toBeNull()
    expect(result.product).toBeNull()
    expect(result.residual).toBeNull()
    expect(result.warnings).toHaveLength(1)
    expect(str(result.cofactors)).toEqual([
      ['4', '-2'],
      ['-2', '1'],
    ])
  })

  it('detecta que una matriz no simétrica no coincide con su transpuesta', () => {
    expect(calculateOperations(m([[1, 2], [3, 4]])).isSymmetric).toBe(false)
  })
})
