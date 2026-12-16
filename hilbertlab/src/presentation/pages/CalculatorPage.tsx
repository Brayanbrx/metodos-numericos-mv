import { PageHeader, PendingSection } from '../components/layout/PageHeader'

export function CalculatorPage() {
  return (
    <>
      <PageHeader
        title="Calculadora"
        description="Genera la matriz de Hilbert de orden N y calcula sus operaciones matriciales con el procedimiento explicado."
      />
      <PendingSection
        phase="F1 motor matemático · F2 interfaz"
        items={[
          'Selector de N (1 a 10, inicial 4) y formato fracciones/decimales.',
          'Determinante, transpuesta, menores, cofactores, adjunta e inversa.',
          'Comprobación H·H⁻¹ y residuo en norma infinito.',
          'Procedimiento con fórmulas (KaTeX).',
        ]}
      />
    </>
  )
}
