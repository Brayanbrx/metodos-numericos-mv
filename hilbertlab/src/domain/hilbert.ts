import { RefDecimal, type DecimalConstructor } from './decimal'
import { MAX_ORDER, MIN_ORDER } from './limits'
import { MatrixError, type Fraction, type Matrix } from './matrix.types'

export { DEFAULT_ORDER, MAX_ORDER, MIN_ORDER } from './limits'

/** Acepta solamente enteros entre MIN_ORDER y MAX_ORDER. */
export function validateOrder(n: number): void {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < MIN_ORDER || n > MAX_ORDER) {
    throw new MatrixError(
      'INVALID_ORDER',
      `El orden debe ser un entero entre ${MIN_ORDER} y ${MAX_ORDER}; se recibió ${String(n)}.`,
    )
  }
}

/** Matriz de Hilbert: Hᵢⱼ = 1 / (i + j − 1) con índices desde 1; 1 / (i + j + 1) desde 0. O(n²). */
export function generateHilbert(n: number, Dec: DecimalConstructor = RefDecimal): Matrix {
  validateOrder(n)
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => new Dec(1).dividedBy(i + j + 1)),
  )
}

/** Fracciones exactas de la matriz original, obtenidas de los índices sin reconstruirlas desde decimales. */
export function hilbertFractions(n: number): Fraction[][] {
  validateOrder(n)
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => ({ numerator: 1n, denominator: BigInt(i + j + 1) })),
  )
}

// ---------------------------------------------------------------------------
// Referencias exactas (plan, sección 6.8). Sirven para validar los algoritmos
// generales; no sustituyen la eliminación gaussiana ni el método de la adjunta.
// ---------------------------------------------------------------------------

export function factorial(n: number): bigint {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`Factorial no definido para ${n}.`)
  let result = 1n
  for (let k = 2n; k <= BigInt(n); k++) result *= k
  return result
}

/** Coeficiente binomial C(n, k); vale 0 si k < 0 o k > n. */
export function binomial(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n
  const m = Math.min(k, n - k)
  let result = 1n
  for (let i = 1; i <= m; i++) {
    result = (result * BigInt(n - m + i)) / BigInt(i)
  }
  return result
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) [x, y] = [y, x % y]
  return x
}

/** det(Hₙ) = Πₖ₌₀ⁿ⁻¹ (k!)⁴ / Πₖ₌₀²ⁿ⁻¹ k!, como fracción irreducible. */
export function hilbertDeterminantExact(n: number): Fraction {
  validateOrder(n)
  let numerator = 1n
  for (let k = 0; k < n; k++) numerator *= factorial(k) ** 4n
  let denominator = 1n
  for (let k = 0; k < 2 * n; k++) denominator *= factorial(k)
  const d = gcd(numerator, denominator)
  return { numerator: numerator / d, denominator: denominator / d }
}

/**
 * Elementos enteros de la inversa exacta, con índices desde 1:
 * (Hₙ⁻¹)ᵢⱼ = (−1)ⁱ⁺ʲ (i+j−1) C(n+i−1, n−j) C(n+j−1, n−i) C(i+j−2, i−1)²
 */
export function hilbertInverseExact(n: number): bigint[][] {
  validateOrder(n)
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      const i = r + 1
      const j = c + 1
      const sign = (i + j) % 2 === 0 ? 1n : -1n
      return (
        sign *
        BigInt(i + j - 1) *
        binomial(n + i - 1, n - j) *
        binomial(n + j - 1, n - i) *
        binomial(i + j - 2, i - 1) ** 2n
      )
    }),
  )
}

/** Determinante de referencia convertido a Decimal desde la fracción exacta. */
export function hilbertDeterminantReference(n: number, Dec: DecimalConstructor = RefDecimal) {
  const { numerator, denominator } = hilbertDeterminantExact(n)
  return new Dec(numerator.toString()).dividedBy(denominator.toString())
}

/** Inversa de referencia convertida a Decimal desde los enteros exactos. */
export function hilbertInverseReference(n: number, Dec: DecimalConstructor = RefDecimal): Matrix {
  return hilbertInverseExact(n).map((row) => row.map((value) => new Dec(value.toString())))
}
