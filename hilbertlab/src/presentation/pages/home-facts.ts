/**
 * Cifras de H₁₀ que se citan en la página de inicio. Se escriben como texto para no calcular
 * H₁₀ al abrir la aplicación; tests/home-facts.test.ts comprueba que coinciden con el motor.
 */
export const HOME_FACTS = {
  order: 10,
  determinant: '2.2 × 10⁻⁵³',
  conditionNumber: '3.5 × 10¹³',
  digitsAtRisk: 13,
  roundDecimals: 4,
  inputChangePercent: '0.0077',
  inverseChangePercent: '100',
} as const
