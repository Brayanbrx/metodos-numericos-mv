import { PageHeader, PendingSection } from '../components/layout/PageHeader'

export function AnalysisPage() {
  return (
    <>
      <PageHeader
        title="Análisis numérico"
        description="Compara la matriz de referencia con una matriz de entradas redondeadas o truncadas y mide la sensibilidad de los resultados."
      />
      <PendingSection
        phase="F3 análisis numérico"
        items={[
          'Modo redondeo/truncamiento y 1 a 12 decimales.',
          'Errores absoluto y relativo del determinante.',
          'Error relativo de la inversa y residuos en norma infinito.',
          'Número de condición κ∞ y advertencias de singularidad.',
        ]}
      />
    </>
  )
}
