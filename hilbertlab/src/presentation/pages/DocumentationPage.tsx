import { PageHeader, PendingSection } from '../components/layout/PageHeader'

export function DocumentationPage() {
  return (
    <>
      <PageHeader
        title="Documentación"
        description="Marco teórico, tecnologías, arquitectura, algoritmos, pruebas, despliegue y manual de usuario."
      />
      <PendingSection
        phase="F4 documentación"
        items={['Contenido generado desde docs/DOCUMENTACION.md con fórmulas KaTeX.']}
      />
    </>
  )
}
