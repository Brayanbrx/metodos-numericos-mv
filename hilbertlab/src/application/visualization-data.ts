import type Decimal from 'decimal.js'
import { determinant } from '../domain/determinant'
import { MAX_ORDER, MIN_ORDER, generateHilbert, hilbertDeterminantExact } from '../domain/hilbert'
import type { Fraction } from '../domain/matrix.types'

export interface DeterminantPoint {
  order: number
  /** det(Hₙ) calculado por eliminación gaussiana con 60 dígitos. */
  determinant: Decimal
  /** Valor exacto por la fórmula de factoriales, para el tooltip. */
  exact: Fraction
  /** log₁₀ det(Hₙ), calculado con Decimal: no se pierde aunque el valor sea diminuto. */
  log10: number
}

let cachedSeries: DeterminantPoint[] | null = null

/** Determinante de Hₙ para N = 1 a 10 (RF-12). Se calcula una vez: no depende de ningún parámetro. */
export function determinantSeries(): DeterminantPoint[] {
  cachedSeries ??= Array.from({ length: MAX_ORDER - MIN_ORDER + 1 }, (_, k) => {
    const order = MIN_ORDER + k
    const det = determinant(generateHilbert(order))
    return { order, determinant: det, exact: hilbertDeterminantExact(order), log10: det.log(10).toNumber() }
  })
  return cachedSeries
}
