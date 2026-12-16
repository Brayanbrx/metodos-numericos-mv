import { useMemo } from 'react'
import { calculateMatrix, type CalculationResult } from '../../application/calculate-matrix'

/**
 * Los resultados dependen solo del orden y no se modifican, así que se guardan por orden:
 * cambiar de operación o de página no recalcula, y volver a un N anterior es inmediato.
 */
const cache = new Map<number, CalculationResult>()

export function useMatrixCalculation(order: number): CalculationResult {
  return useMemo(() => {
    let result = cache.get(order)
    if (!result) {
      result = calculateMatrix(order)
      cache.set(order, result)
    }
    return result
  }, [order])
}
