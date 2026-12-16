import { PageHeader, PendingSection } from '../components/layout/PageHeader'

export function VisualizationPage() {
  return (
    <>
      <PageHeader
        title="Visualización"
        description="Representaciones gráficas interactivas de la matriz de Hilbert, su inversa y su determinante."
      />
      <PendingSection
        phase="F3 gráficos"
        items={[
          'Mapa de calor de H o H⁻¹.',
          'Superficie 3D (columna, fila, valor).',
          'Determinante frente a N en escala logarítmica.',
        ]}
      />
    </>
  )
}
