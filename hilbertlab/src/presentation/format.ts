import type Decimal from 'decimal.js'
import type { Fraction, ReadonlyMatrix } from '../domain/matrix.types'

/** Por encima de este valor absoluto se usa notación científica. */
const FIXED_MAX = 1e15
/** Por debajo de este valor absoluto se usa notación científica, aunque haya decimales suficientes. */
const FIXED_MIN = 1e-4

/**
 * Formatea un valor para mostrarlo con `decimals` decimales.
 * Usa notación científica para valores muy pequeños o muy grandes, de modo que un valor
 * distinto de cero nunca se muestre como cero por efecto del formato (plan, sección 7.4).
 * Solo afecta a la presentación: no modifica el valor calculado.
 */
export function formatDecimal(value: Decimal, decimals: number): string {
  if (value.isZero()) return '0'
  const abs = value.abs()
  const minFixed = Math.max(FIXED_MIN, 10 ** (1 - decimals))
  if (abs.lessThan(minFixed) || abs.greaterThanOrEqualTo(FIXED_MAX)) {
    return trimMantissa(value.toExponential(decimals))
  }
  return value.toFixed(decimals)
}

/** 1.050000e-55 → 1.05e-55 y 4.000000e-56 → 4.0e-56: los ceros de relleno sugerirían dígitos que no aporta el valor. */
function trimMantissa(scientific: string): string {
  const [mantissa, exponent] = scientific.split('e')
  if (!mantissa.includes('.')) return scientific
  const trimmed = mantissa.replace(/0+$/, '').replace(/\.$/, '.0')
  return `${trimmed}e${exponent}`
}

/** Igual que formatDecimal, pero en notación TeX: 1.65e-7 → 1.65 \times 10^{-7}. */
export function formatDecimalTex(value: Decimal, decimals: number): string {
  const text = formatDecimal(value, decimals)
  const [mantissa, exponent] = text.split('e')
  return exponent === undefined ? mantissa : `${mantissa} \\times 10^{${Number(exponent)}}`
}

export function formatMatrix(matrix: ReadonlyMatrix, decimals: number): string[][] {
  return matrix.map((row) => row.map((value) => formatDecimal(value, decimals)))
}

export function formatFraction({ numerator, denominator }: Fraction): string {
  return denominator === 1n ? numerator.toString() : `${numerator}/${denominator}`
}

export function fractionTex({ numerator, denominator }: Fraction): string {
  if (denominator === 1n) return numerator.toString()
  const sign = numerator < 0n ? '-' : ''
  const abs = numerator < 0n ? -numerator : numerator
  return `${sign}\\frac{${abs}}{${denominator}}`
}

export function formatFractionMatrix(fractions: readonly (readonly Fraction[])[]): string[][] {
  return fractions.map((row) => row.map(formatFraction))
}

/** Matriz entre paréntesis en TeX a partir de celdas ya formateadas en TeX. */
export function matrixTex(cells: readonly (readonly string[])[]): string {
  return `\\begin{pmatrix} ${cells.map((row) => row.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`
}

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉'

/** 10 → ₁₀, para rótulos como H₁₀ en texto plano. */
export function subscript(n: number): string {
  return String(n).replace(/\d/g, (digit) => SUBSCRIPT_DIGITS[Number(digit)])
}
