import { describe, expect, it } from 'vitest'
import { analyzePrecision, type ApproximationMode } from '../src/application/analyze-precision'
import { calculateMatrix } from '../src/application/calculate-matrix'
import { determinantSeries } from '../src/application/visualization-data'
import { hilbertDeterminantReference } from '../src/domain/hilbert'
import { TOLERANCE, relativeError } from './helpers'

describe('caso de uso analyzePrecision', () => {
  it('H₄ redondeada a 4 decimales: métricas coherentes', () => {
    const result = analyzePrecision(4, 4, 'round')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const a = result.value
    expect(a.singular).toBe(false)
    expect(a.reliable).toBe(true)
    expect(a.workingPrecision).toBe(60)
    expect(a.approximate.original[0][2].toString()).toBe('0.3333')
    expect(a.inputRelativeErrorPercent.isPositive()).toBe(true)
    expect(a.determinantAbsoluteError.isNegative()).toBe(false)
    expect(a.determinantRelativeErrorPercent.isPositive()).toBe(true)
    expect(a.inverseRelativeErrorPercent?.isPositive()).toBe(true)
    // El error de los datos se amplifica, pero nunca más que κ∞(H) (cota de la teoría de perturbaciones, a primer orden).
    expect(a.amplification?.greaterThan(1)).toBe(true)
    expect(a.reference.conditionNumber?.toDecimalPlaces(20).toString()).toBe('28375')
    expect(a.digitsAtRisk).toBeCloseTo(Math.log10(28375), 10)
    expect(a.approximate.residual?.lessThanOrEqualTo(TOLERANCE)).toBe(true)
    expect(a.warnings).toEqual([])
  })

  it('las métricas del determinante usan la fórmula |d̂ − d| / |d| · 100', () => {
    const result = analyzePrecision(3, 2, 'truncate')
    if (!result.ok) throw new Error('debe calcularse')
    const a = result.value
    const expected = relativeError(a.approximate.determinant.value, a.reference.determinant.value).times(100)
    expect(a.determinantRelativeErrorPercent.equals(expected)).toBe(true)
  })

  it('H₁₀ redondeada a 1 decimal es singular (CP-15): estado controlado y sin métricas falsas', () => {
    const result = analyzePrecision(10, 1, 'round')
    if (!result.ok) throw new Error('debe calcularse')
    const a = result.value
    expect(a.singular).toBe(true)
    expect(a.approximateExactDeterminant.isZero()).toBe(true)
    expect(a.approximate.inverse).toBeNull()
    expect(a.inverseRelativeErrorPercent).toBeNull()
    expect(a.amplification).toBeNull()
    expect(a.determinantRelativeErrorPercent.toString()).toBe('100')
    expect(a.warnings.some((w) => w.includes('singular'))).toBe(true)
  })

  it('reutiliza las operaciones de H ya calculadas', () => {
    const calc = calculateMatrix(5)
    if (!calc.ok) throw new Error('debe calcularse')
    const result = analyzePrecision(5, 6, 'truncate', calc.value)
    if (!result.ok) throw new Error('debe calcularse')
    expect(result.value.reference).toBe(calc.value)
  })

  it.each([
    [0, 4],
    [11, 4],
    [4, 0],
    [4, 13],
  ])('devuelve un error controlado para N=%s, p=%s', (n, p) => {
    expect(analyzePrecision(n, p, 'round').ok).toBe(false)
  })

  it('todas las combinaciones dan un resultado singular, fiable o con advertencia', () => {
    for (const mode of ['round', 'truncate'] as ApproximationMode[]) {
      for (let n = 1; n <= 10; n++) {
        for (const p of [1, 2, 4, 8, 12]) {
          const result = analyzePrecision(n, p, mode)
          if (!result.ok) throw new Error(result.error)
          const a = result.value
          expect(a.singular || a.reliable || a.warnings.length > 0).toBe(true)
          if (a.reliable) {
            expect(a.inverseRelativeErrorPercent).not.toBeNull()
            expect(a.inverseRelativeErrorPercent?.isNegative()).toBe(false)
          }
        }
      }
    }
  }, 60_000)
})

describe('serie del determinante (RF-12)', () => {
  it('calcula det(Hₙ) para N = 1 a 10, positivo y decreciente', () => {
    const series = determinantSeries()
    expect(series.map((p) => p.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    for (const point of series) {
      expect(point.determinant.isPositive()).toBe(true)
      expect(relativeError(point.determinant, hilbertDeterminantReference(point.order)).lessThanOrEqualTo(TOLERANCE)).toBe(
        true,
      )
    }
    for (let k = 1; k < series.length; k++) expect(series[k].log10).toBeLessThan(series[k - 1].log10)
    expect(series[3].log10).toBeCloseTo(-Math.log10(6048000), 10)
    expect(series[9].log10).toBeCloseTo(-52.66, 2)
  })
})
