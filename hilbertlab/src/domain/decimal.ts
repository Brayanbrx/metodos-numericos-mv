import Decimal from 'decimal.js'
import type { ReadonlyMatrix } from './matrix.types'

/** Dígitos significativos del motor de referencia (plan, sección 4.1). */
export const REFERENCE_PRECISION = 60

/** Precisión ampliada para repetir cálculos dudosos (plan, sección 6.2). */
export const HIGH_PRECISION = 100

export type DecimalConstructor = Decimal.Constructor

/**
 * Crea un constructor Decimal independiente con la precisión indicada.
 * Usar instancias clonadas evita modificar la configuración global entre experimentos.
 */
export function createDecimal(precision: number = REFERENCE_PRECISION): DecimalConstructor {
  return Decimal.clone({ precision, rounding: Decimal.ROUND_HALF_UP })
}

/** Constructor del motor de referencia: 60 dígitos significativos. */
export const RefDecimal: DecimalConstructor = createDecimal(REFERENCE_PRECISION)

/**
 * Devuelve el constructor con el que se crearon los valores de la matriz.
 * Decimal.js asigna a cada instancia el constructor que la creó, y sus operaciones
 * usan la precisión de ese constructor. Así los algoritmos respetan la precisión de los datos.
 */
export function decimalConstructorOf(matrix: ReadonlyMatrix): DecimalConstructor {
  const first = matrix[0]?.[0]
  return first ? (first.constructor as DecimalConstructor) : RefDecimal
}
