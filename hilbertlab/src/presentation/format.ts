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
  return scientificToTex(formatDecimal(value, decimals))
}

/**
 * Formatea con `digits` cifras significativas, para métricas (errores, número de condición).
 * Usa notación científica fuera de [10⁻³, 10⁶).
 */
export function formatSignificant(value: Decimal, digits: number): string {
  if (value.isZero()) return '0'
  const abs = value.abs()
  if (abs.lessThan('1e-3') || abs.greaterThanOrEqualTo('1e6')) {
    return trimMantissa(value.toExponential(digits - 1))
  }
  return value.toSignificantDigits(digits).toFixed()
}

/** formatSignificant en notación TeX. */
export function formatSignificantTex(value: Decimal, digits: number): string {
  return scientificToTex(formatSignificant(value, digits))
}

function scientificToTex(text: string): string {
  const [mantissa, exponent] = text.split('e')
  return exponent === undefined ? mantissa : `${mantissa} \\times 10^{${Number(exponent)}}`
}

export function formatMatrix(matrix: ReadonlyMatrix, decimals: number): string[][] {
  return matrix.map((row) => row.map((value) => formatDecimal(value, decimals)))
}

/**
 * Notación fija con exactamente `decimals` decimales, para valores que ya tienen esa cantidad
 * de decimales (las entradas de Ĥ): no se pierde información y un cero real se muestra como 0.0.
 */
export function formatFixedMatrix(matrix: ReadonlyMatrix, decimals: number): string[][] {
  return matrix.map((row) => row.map((value) => value.toFixed(decimals)))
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

const SUPERSCRIPT: Record<string, string> = {
  '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
}

/** 2.2e-53 → 2.2 × 10⁻⁵³: notación científica en texto plano, sin KaTeX. */
function scientificToText(text: string): string {
  const [mantissa, exponent] = text.split('e')
  if (exponent === undefined) return mantissa
  const power = String(Number(exponent)).replace(/[-\d]/g, (c) => SUPERSCRIPT[c])
  return `${mantissa} × 10${power}`
}

/** formatSignificant en texto plano legible (para títulos y cifras sueltas). */
export function formatSignificantText(value: Decimal, digits: number): string {
  return scientificToText(formatSignificant(value, digits))
}

/** formatDecimal en texto plano legible: 1.65e-7 → 1.65 × 10⁻⁷. */
export function formatDecimalText(value: Decimal, decimals: number): string {
  return scientificToText(formatDecimal(value, decimals))
}

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉'

/** 10 → ₁₀, para rótulos como H₁₀ en texto plano. */
export function subscript(n: number): string {
  return String(n).replace(/\d/g, (digit) => SUBSCRIPT_DIGITS[Number(digit)])
}
