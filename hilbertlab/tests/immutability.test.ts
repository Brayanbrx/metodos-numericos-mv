import { describe, expect, it } from 'vitest'
import { adjugate, cofactorMatrix, cofactorsFromMinors, minorMatrix } from '../src/domain/cofactors'
import { determinantDetailed } from '../src/domain/determinant'
import { generateHilbert } from '../src/domain/hilbert'
import { checkInverse, inverse } from '../src/domain/inverse'
import { infinityNorm, multiply, submatrix, subtract, transpose } from '../src/domain/operations'
import { freeze, m, str } from './helpers'

describe('inmutabilidad (CP-16)', () => {
  it('ninguna operación modifica sus matrices de entrada', () => {
    const h = generateHilbert(5)
    const snapshot = str(h)
    const frozen = freeze(h)

    determinantDetailed(frozen)
    transpose(frozen)
    submatrix(frozen, 1, 2)
    multiply(frozen, frozen)
    subtract(frozen, frozen)
    infinityNorm(frozen)
    const minors = freeze(minorMatrix(frozen))
    const cofactors = freeze(cofactorsFromMinors(minors))
    adjugate(cofactors)
    cofactorMatrix(frozen)
    const result = inverse(frozen)
    if (!result.ok) throw new Error('H₅ debe ser invertible')
    checkInverse(frozen, freeze(result.inverse))

    expect(str(h)).toEqual(snapshot)
  })

  it('la eliminación con intercambio de filas no altera la entrada', () => {
    const a = m([[1, 2], [3, 4]])
    const snapshot = str(a)
    determinantDetailed(freeze(a))
    expect(str(a)).toEqual(snapshot)
  })
})
