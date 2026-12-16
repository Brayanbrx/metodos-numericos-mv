import { describe, expect, it } from 'vitest'
import { analyzePrecision } from '../src/application/analyze-precision'
import { calculateMatrix } from '../src/application/calculate-matrix'
import { formatSignificantText } from '../src/presentation/format'
import { HOME_FACTS } from '../src/presentation/pages/home-facts'

describe('cifras citadas en la página de inicio', () => {
  const calc = calculateMatrix(HOME_FACTS.order)
  if (!calc.ok) throw new Error(calc.error)

  it('determinante de H₁₀', () => {
    expect(formatSignificantText(calc.value.determinant.value, 2)).toBe(HOME_FACTS.determinant)
  })

  it('número de condición de H₁₀ y dígitos en riesgo', () => {
    const kappa = calc.value.conditionNumber
    expect(kappa).not.toBeNull()
    expect(formatSignificantText(kappa!, 2)).toBe(HOME_FACTS.conditionNumber)
    expect(Math.floor(Math.log10(kappa!.toNumber()))).toBe(HOME_FACTS.digitsAtRisk)
  })

  it('redondear H₁₀ a 4 decimales: cambio de los datos y de la inversa', () => {
    const analysis = analyzePrecision(HOME_FACTS.order, HOME_FACTS.roundDecimals, 'round', calc.value)
    if (!analysis.ok) throw new Error(analysis.error)
    expect(formatSignificantText(analysis.value.inputRelativeErrorPercent, 2)).toBe(HOME_FACTS.inputChangePercent)
    expect(analysis.value.inverseRelativeErrorPercent).not.toBeNull()
    expect(formatSignificantText(analysis.value.inverseRelativeErrorPercent!, 3)).toBe(HOME_FACTS.inverseChangePercent)
  })
})
