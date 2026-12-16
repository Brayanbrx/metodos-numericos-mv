import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { NAV_ITEMS } from '../navigation'
import { PageHeader } from '../components/layout/PageHeader'
import { Tex } from '../components/math/Tex'

const OBJECTIVES = [
  'Generar matrices de Hilbert de orden N × N (1 a 10).',
  'Calcular determinante, transpuesta, menores, cofactores, adjunta e inversa.',
  'Comprobar la inversa y medir la desviación respecto a la identidad.',
  'Visualizar las matrices y el comportamiento del determinante.',
  'Evaluar el efecto del redondeo y truncamiento y el número de condición.',
]

export function HomePage() {
  return (
    <>
      <PageHeader
        title="HilbertLab"
        description="Simulador gráfico para el cálculo y análisis numérico de matrices de Hilbert. Todos los cálculos se realizan en tu navegador con aritmética decimal de alta precisión."
      >
        <Tex
          math={String.raw`H_{ij} = \frac{1}{i+j-1}, \qquad 1 \le i, j \le n`}
          className="mt-4 block text-lg text-blue-950"
        />
      </PageHeader>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-semibold text-blue-950">Objetivos</h2>
        <ul className="list-disc space-y-1 pl-5 text-slate-700">
          {OBJECTIVES.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-blue-950">Módulos</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {NAV_ITEMS.filter((item) => item.path !== '/').map(({ path, label, description, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="group flex gap-4 rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-blue-900"
            >
              <Icon className="size-6 shrink-0 text-blue-900" aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="flex items-center gap-1 font-semibold text-blue-950">
                  {label}
                  <ArrowRight
                    className="size-4 opacity-0 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </h3>
                <p className="mt-1 text-sm text-slate-600">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
