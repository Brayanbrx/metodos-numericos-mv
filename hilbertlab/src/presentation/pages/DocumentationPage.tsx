import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import source from '../../../docs/DOCUMENTACION.md?raw'
import { PageHeader } from '../components/layout/PageHeader'
import { renderDocument } from '../docs/markdown'

// El documento es un archivo del propio proyecto: se convierte una sola vez, al cargar la página.
const { html, toc } = renderDocument(source)

export function DocumentationPage() {
  const { hash } = useLocation()

  // Al abrir un enlace con ancla (…/documentacion#10-pruebas) se baja hasta ese capítulo.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash])

  return (
    <>
      <PageHeader
        title="Documentación"
        description="Marco teórico, algoritmos, implementación, pruebas, despliegue y manual de usuario. Es el mismo texto que docs/DOCUMENTACION.md en el repositorio."
      />

      <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="Capítulos" className="border-y border-line py-3 lg:sticky lg:top-8">
          <ol className="space-y-1 text-sm">
            {toc.map(({ id, text }) => (
              <li key={id}>
                <a href={`#${id}`} className="block py-0.5 text-muted hover:text-ink hover:underline">
                  {text}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* HTML generado desde el Markdown del repositorio: no contiene datos de usuarios. */}
        <article className="doc min-w-0 max-w-[72ch]" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </>
  )
}
