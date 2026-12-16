export const OPERATIONS = [
  { id: 'determinant', label: 'Determinante' },
  { id: 'transpose', label: 'Transpuesta' },
  { id: 'minors', label: 'Menores' },
  { id: 'cofactors', label: 'Cofactores' },
  { id: 'adjugate', label: 'Adjunta' },
  { id: 'inverse', label: 'Inversa' },
  { id: 'check', label: 'Comprobación H·H⁻¹' },
] as const

export type OperationId = (typeof OPERATIONS)[number]['id']

export interface Cell {
  row: number
  col: number
}

/**
 * Celda que se usa como ejemplo en el procedimiento y se destaca en la tabla (índices desde 0).
 * Para cofactores y adjunta se elige (1, 2) porque muestra el cambio de signo y la transposición.
 */
export function exampleCell(operation: OperationId, order: number): Cell | undefined {
  switch (operation) {
    case 'minors':
    case 'inverse':
      return { row: 0, col: 0 }
    case 'transpose':
    case 'cofactors':
    case 'adjugate':
      return order >= 2 ? { row: 0, col: 1 } : { row: 0, col: 0 }
    default:
      return undefined
  }
}
