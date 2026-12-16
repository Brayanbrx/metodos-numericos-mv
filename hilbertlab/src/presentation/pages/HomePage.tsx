import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { NAV_ITEMS } from '../navigation'
import { PageHeader } from '../components/layout/PageHeader'
import { Tex } from '../components/math/Tex'
import { MatrixTable } from '../components/matrix/MatrixTable'
import { subscript } from '../format'
import { HOME_FACTS as F } from './home-facts'

/** H₄ en fracciones: 1/(i+j−1) escrito directamente, sin cargar el motor al abrir la página. */
const H4 = Array.from({ length: 4 }, (_, i) =>
  Array.from({ length: 4 }, (_, j) => (i + j === 0 ? '1' : `1/${i + j + 1}`)),
)

function Figure({ children }: { children: ReactNode }) {
  return <strong className="font-semibold whitespace-nowrap tabular-nums text-ink">{children}</strong>
}

function Fact({ children, to, action }: { children: ReactNode; to: string; action: string }) {
  return (
    <li className="py-4">
      <p className="text-body">{children}</p>
      <Link to={to} className="mt-1 inline-block text-sm font-medium text-ink-2 underline-offset-4 hover:underline">
        {action} →
      </Link>
    </li>
  )
}

export function HomePage() {
  const n = subscript(F.order)

  return (
    <>
      <PageHeader
        title="Matrices de Hilbert"
        description="Sus entradas son fracciones simples, pero están entre las matrices peor condicionadas que se conocen. HilbertLab calcula sus operaciones con 60 dígitos y muestra cuánto cambian los resultados cuando los datos se redondean o truncan."
      >
        <Tex
          math={String.raw`H_{ij} = \frac{1}{i+j-1}, \qquad 1 \le i, j \le n`}
          className="mt-4 block text-lg text-ink"
        />
      </PageHeader>

      <section aria-labelledby="crecer-n" className="mt-10 grid items-start gap-x-12 gap-y-8 lg:grid-cols-[auto_1fr]">
        <figure>
          <MatrixTable label="Matriz de Hilbert H₄" cells={H4} diagonal />
          <figcaption className="mt-2 text-sm text-muted">H₄ en fracciones exactas.</figcaption>
        </figure>

        <div className="max-w-[62ch]">
          <h2 id="crecer-n" className="text-lg font-semibold text-ink">
            Qué pasa cuando N crece
          </h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            <Fact to="/visualizacion" action="Ver la caída del determinante">
              El determinante de H{n} es <Figure>{F.determinant}</Figure>. Parece cero, pero la matriz sigue siendo
              invertible.
            </Fact>
            <Fact to="/analisis" action="Ver el número de condición">
              Su número de condición es κ∞(H{n}) ≈ <Figure>{F.conditionNumber}</Figure>: un error en los datos puede
              costar unos {F.digitsAtRisk} dígitos correctos del resultado.
            </Fact>
            <Fact to="/analisis" action="Repetir el experimento">
              Redondear H{n} a {F.roundDecimals} decimales cambia los datos un{' '}
              <Figure>{F.inputChangePercent}&#8239;%</Figure> y su inversa un{' '}
              <Figure>{F.inverseChangePercent}&#8239;%</Figure>.
            </Fact>
          </ul>
        </div>
      </section>

      <section aria-labelledby="modulos" className="mt-12">
        <h2 id="modulos" className="text-lg font-semibold text-ink">
          Módulos
        </h2>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {NAV_ITEMS.filter((item) => item.path !== '/').map(({ path, label, description }) => (
            <li key={path}>
              <Link to={path} className="group flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="font-semibold text-ink group-hover:underline group-hover:underline-offset-4 sm:w-44 sm:shrink-0">
                  {label}
                </span>
                <span className="text-sm text-muted">{description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
