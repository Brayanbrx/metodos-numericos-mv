import type Decimal from 'decimal.js'
import { HIGH_PRECISION, REFERENCE_PRECISION, createDecimal } from '../domain/decimal'
import { exactIntegerDeterminant } from '../domain/determinant'
import { generateHilbert, validateOrder } from '../domain/hilbert'
import { MatrixError, type ApproximationMode, type ReadonlyMatrix } from '../domain/matrix.types'
import {
  approximateHilbertScaled,
  approximateMatrix,
  matrixRelativeError,
  relativeError,
  validateApproxDecimals,
} from '../domain/numerical-analysis'
import { calculateOperations, type OperationsResult } from './calculate-matrix'

export type { ApproximationMode } from '../domain/matrix.types'

/**
 * Concordancia exigida entre el determinante decimal de Ĥ y su valor exacto (aritmética entera)
 * para considerar fiable el cálculo decimal; la misma tolerancia que el plan fija para H.
 */
const RELIABILITY_TOLERANCE = '1e-20'

export interface PrecisionAnalysis {
  order: number
  decimals: number
  mode: ApproximationMode
  /** H con 60 dígitos y todas sus operaciones. */
  reference: OperationsResult
  /** Ĥ: H con las entradas redondeadas o truncadas, procesada con el mismo motor. */
  approximate: OperationsResult
  /** det(Ĥ) exacto, calculado con enteros (Bareiss) y convertido a decimal. */
  approximateExactDeterminant: Decimal
  /** Ĥ es singular: confirmado exactamente, no por tolerancia. */
  singular: boolean
  /** El cálculo decimal de Ĥ coincide con su determinante exacto y su residuo es pequeño. */
  reliable: boolean
  /** Dígitos significativos con los que se calculó Ĥ: 60, o 100 si hubo que repetir. */
  workingPrecision: number
  /** Perturbación de los datos: ‖Ĥ − H‖∞ / ‖H‖∞ · 100. */
  inputRelativeErrorPercent: Decimal
  /** |det(Ĥ) − det(H)| */
  determinantAbsoluteError: Decimal
  /** |det(Ĥ) − det(H)| / |det(H)| · 100 */
  determinantRelativeErrorPercent: Decimal
  /** ‖Ĥ⁻¹ − H⁻¹‖∞ / ‖H⁻¹‖∞ · 100; null si Ĥ no tiene inversa fiable. */
  inverseRelativeErrorPercent: Decimal | null
  /** Error relativo de la inversa dividido entre el error relativo de los datos. */
  amplification: Decimal | null
  /** log₁₀ κ∞(H): dígitos de precisión que pueden perderse aproximadamente. */
  digitsAtRisk: number
  warnings: string[]
}

export type PrecisionResult = { ok: true; value: PrecisionAnalysis } | { ok: false; error: string }

const HUNDRED = 100

function isReliable(ops: OperationsResult, exactDeterminant: Decimal): boolean {
  const det = ops.determinant.value
  if (det.isZero()) return false
  if (relativeError(det, exactDeterminant).greaterThan(RELIABILITY_TOLERANCE)) return false
  return ops.residual !== null && ops.residual.lessThanOrEqualTo(RELIABILITY_TOLERANCE)
}

function withPrecision(matrix: ReadonlyMatrix, precision: number) {
  const Dec = createDecimal(precision)
  // Las entradas de Ĥ tienen como máximo 12 decimales: la conversión es exacta.
  return matrix.map((row) => row.map((value) => new Dec(value)))
}

/**
 * Experimento de precisión (plan, sección 7): compara H con Ĥ, cuyas entradas se redondean o
 * truncan a `decimals` decimales. Ambas se procesan con el mismo motor de alta precisión para
 * aislar el efecto de aproximar los datos de entrada.
 *
 * La singularidad de Ĥ se decide de forma exacta con enteros (Bareiss sobre 10ᵖ·Ĥ). Si el cálculo
 * decimal no concuerda con el determinante exacto, se repite con 100 dígitos; si aun así no
 * concuerda, la inversión se declara numéricamente no fiable en lugar de mostrar valores dudosos.
 *
 * `reference` permite reutilizar las operaciones de H ya calculadas por la calculadora.
 */
export function analyzePrecision(
  order: number,
  decimals: number,
  mode: ApproximationMode,
  reference?: OperationsResult,
): PrecisionResult {
  try {
    validateOrder(order)
    validateApproxDecimals(decimals)
    const ref = reference ?? calculateOperations(generateHilbert(order))

    const scaled = approximateHilbertScaled(order, decimals, mode)
    const exactInteger = exactIntegerDeterminant(scaled)
    const singular = exactInteger === 0n
    const exactDeterminantOf = (precision: number) => {
      const D = createDecimal(precision)
      return new D(exactInteger.toString()).dividedBy(new D(10).pow(decimals * order))
    }

    let approxMatrix = approximateMatrix(ref.original, decimals, mode)
    let approximate = calculateOperations(approxMatrix, { singular })
    let workingPrecision = REFERENCE_PRECISION
    let reliable = singular || isReliable(approximate, exactDeterminantOf(REFERENCE_PRECISION))

    if (!reliable) {
      approxMatrix = withPrecision(approxMatrix, HIGH_PRECISION)
      approximate = calculateOperations(approxMatrix)
      workingPrecision = HIGH_PRECISION
      reliable = isReliable(approximate, exactDeterminantOf(HIGH_PRECISION))
    }

    const warnings: string[] = []
    if (singular) {
      warnings.push(
        'Ĥ es singular: su determinante exacto, calculado con aritmética entera, es cero. No tiene inversa, así que las métricas de la inversa no están disponibles.',
      )
    } else if (!reliable) {
      warnings.push(
        'Incluso con 100 dígitos, el cálculo decimal de Ĥ no concuerda con su determinante exacto: la inversión es numéricamente no fiable y sus métricas no se muestran.',
      )
    }

    const approximateInverse = reliable ? approximate.inverse : null
    const inputError = matrixRelativeError(approxMatrix, ref.original)
    const inverseError =
      approximateInverse && ref.inverse ? matrixRelativeError(approximateInverse, ref.inverse) : null
    const refDet = ref.determinant.value
    // Si el cálculo decimal no es fiable se usa el determinante exacto de Ĥ.
    const approxDet = reliable && !singular ? approximate.determinant.value : exactDeterminantOf(REFERENCE_PRECISION)

    return {
      ok: true,
      value: {
        order,
        decimals,
        mode,
        reference: ref,
        approximate: reliable
          ? approximate
          : { ...approximate, inverse: null, product: null, difference: null, residual: null, conditionNumber: null },
        approximateExactDeterminant: exactDeterminantOf(REFERENCE_PRECISION),
        singular,
        reliable: reliable && !singular,
        workingPrecision,
        inputRelativeErrorPercent: inputError.times(HUNDRED),
        determinantAbsoluteError: approxDet.minus(refDet).abs(),
        determinantRelativeErrorPercent: relativeError(approxDet, refDet).times(HUNDRED),
        inverseRelativeErrorPercent: inverseError ? inverseError.times(HUNDRED) : null,
        amplification: inverseError && !inputError.isZero() ? inverseError.dividedBy(inputError) : null,
        digitsAtRisk: ref.conditionNumber ? ref.conditionNumber.log(10).toNumber() : Number.NaN,
        warnings: [...ref.warnings, ...warnings],
      },
    }
  } catch (error) {
    if (error instanceof MatrixError) return { ok: false, error: error.message }
    return { ok: false, error: 'Ocurrió un error inesperado durante el análisis.' }
  }
}
