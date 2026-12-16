import { Link } from 'react-router-dom'
import { PageHeader } from '../components/layout/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Página no encontrada" description="La dirección solicitada no corresponde a ningún módulo." />
      <Link to="/" className="font-medium text-ink-2 underline underline-offset-4">
        Volver al inicio
      </Link>
    </>
  )
}
