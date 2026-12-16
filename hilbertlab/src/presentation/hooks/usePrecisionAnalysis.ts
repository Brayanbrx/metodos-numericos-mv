import { useMemo } from 'react'
import { analyzePrecision, type ApproximationMode, type PrecisionResult } from '../../application/analyze-precision'
import { useMatrixCalculation } from './useMatrixCalculation'

/** Resultados por combinación de parámetros: volver a una combinación anterior es inmediato. */
const cache = new Map<string, PrecisionResult>()

export function usePrecisionAnalysis(order: number, decimals: number, mode: ApproximationMode): PrecisionResult {
  // La matriz de referencia es la misma que usa la calculadora: se reutiliza su cálculo.
  const reference = useMatrixCalculation(order)
  return useMemo(() => {
    const key = `${order}|${decimals}|${mode}`
    let result = cache.get(key)
    if (!result) {
      result = analyzePrecision(order, decimals, mode, reference.ok ? reference.value : undefined)
      cache.set(key, result)
    }
    return result
  }, [order, decimals, mode, reference])
}
