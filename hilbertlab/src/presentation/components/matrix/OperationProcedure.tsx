import type { ReactNode } from 'react'
import type Decimal from 'decimal.js'
import type { MatrixCalculation } from '../../../application/calculate-matrix'
import { formatDecimalTex, fractionTex, matrixTex, subscript } from '../../format'
import { Tex } from '../math/Tex'
import type { OperationId } from './operations'

interface OperationProcedureProps {
  calc: MatrixCalculation
  operation: OperationId
  decimals: number
}

interface Procedure {
  formula: string
  formulaNote?: ReactNode
  steps: ReactNode[]
  example: ReactNode
  complexity: string
  complexityNote?: string
}

/** Mayor orden para el que se escribe la submatriz completa en el ejemplo de un menor. */
const MAX_EXAMPLE_SUBMATRIX = 5

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <div className="mt-2 text-slate-700">{children}</div>
    </section>
  )
}

function buildProcedure({ calc, operation, decimals }: OperationProcedureProps): Procedure {
  const n = calc.order
  const H = `H_{${n}}`
  const fmt = (value: Decimal) => formatDecimalTex(value, decimals)
  /** Subíndice TeX de una posición (desde 0); con N = 10 se separan con coma para evitar ambigüedad. */
  const ij = (i: number, j: number) => (n >= 10 ? `${i + 1},${j + 1}` : `${i + 1}${j + 1}`)

  switch (operation) {
    case 'determinant': {
      const det = calc.determinant
      return {
        formula: String.raw`\det(A) = (-1)^{s}\prod_{i=1}^{n} u_{ii}`,
        formulaNote: 'U es la matriz triangular superior obtenida por eliminación y s el número de intercambios de filas.',
        steps: [
          'Se trabaja sobre una copia para no modificar la matriz original.',
          <>
            En cada columna <Tex math="k" /> se elige como pivote el elemento de mayor valor absoluto desde la fila{' '}
            <Tex math="k" /> hacia abajo y se intercambian filas si hace falta. Cada intercambio cambia el signo.
          </>,
          <>
            Se anulan los elementos bajo el pivote restando a cada fila <Tex math="i" /> la fila <Tex math="k" />{' '}
            multiplicada por <Tex math={String.raw`m_{ik} = u_{ik} / u_{kk}`} />.
          </>,
          'Al terminar, U es triangular superior y el determinante es el producto de su diagonal con el signo de los intercambios.',
        ],
        example: det.zeroPivot ? (
          <p>La eliminación encontró una columna sin pivote distinto de cero: el determinante es 0.</p>
        ) : (
          <>
            <p>
              Intercambios de filas: <Tex math={`s = ${det.swaps}`} />. Pivotes obtenidos:
            </p>
            <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {det.pivots.map((pivot, i) => (
                <li key={i}>
                  <Tex math={`u_{${ij(i, i)}} \\approx ${fmt(pivot)}`} />
                </li>
              ))}
            </ul>
            <Tex
              block
              className="mt-2"
              math={String.raw`\det(${H}) = (-1)^{${det.swaps}}\, u_{${ij(0, 0)}} \cdots u_{${ij(n - 1, n - 1)}} \approx ${fmt(det.value)}`}
            />
            <p className="mt-2">
              Referencia exacta por la fórmula de factoriales:{' '}
              <Tex math={`\\det(${H}) = ${fractionTex(calc.reference.determinant)}`} />. Diferencia relativa con el
              valor calculado: <Tex math={formatDecimalTex(calc.reference.determinantRelativeError, 1)} />.
            </p>
          </>
        ),
        complexity: 'O(n^3)',
      }
    }

    case 'transpose':
      return {
        formula: String.raw`(A^{T})_{ij} = A_{ji}`,
        steps: [
          'Cada fila de la matriz pasa a ser una columna del resultado.',
          <>
            Como <Tex math={String.raw`H_{ij} = \frac{1}{i+j-1}`} /> depende solo de <Tex math="i + j" />,
            intercambiar <Tex math="i" /> y <Tex math="j" /> no cambia el valor: la matriz de Hilbert es simétrica y{' '}
            <Tex math="H^{T} = H" />.
          </>,
        ],
        example:
          n >= 2 ? (
            <Tex block math={String.raw`(${H}^{T})_{12} = (${H})_{21} = \frac{1}{2+1-1} = \frac{1}{2}`} />
          ) : (
            <Tex block math={String.raw`(${H}^{T})_{11} = (${H})_{11} = 1`} />
          ),
        complexity: 'O(n^2)',
      }

    case 'minors': {
      const value = calc.minors[0][0]
      const sub = calc.fractions.slice(1).map((row) => row.slice(1).map(fractionTex))
      return {
        formula: String.raw`M_{ij} = \det\big(A^{(i,j)}\big)`,
        formulaNote: (
          <>
            <Tex math="A^{(i,j)}" /> es la submatriz que resulta de eliminar la fila <Tex math="i" /> y la columna{' '}
            <Tex math="j" />.
          </>
        ),
        steps: [
          <>
            Para cada posición <Tex math="(i, j)" /> se eliminan la fila <Tex math="i" /> y la columna{' '}
            <Tex math="j" />.
          </>,
          <>
            Se calcula el determinante de la submatriz de orden <Tex math="n-1" /> por eliminación gaussiana con
            pivoteo.
          </>,
          'Los menores se calculan una sola vez y se reutilizan para los cofactores, la adjunta y la inversa.',
        ],
        example:
          n === 1 ? (
            <p>
              Con N = 1 la submatriz es vacía y, por convención, su determinante vale 1: <Tex math="M_{11} = 1" />.
            </p>
          ) : n <= MAX_EXAMPLE_SUBMATRIX ? (
            <Tex block math={String.raw`M_{11} = \det ${matrixTex(sub)} \approx ${fmt(value)}`} />
          ) : (
            <p>
              <Tex math="M_{1,1}" /> es el determinante de la submatriz de orden {n - 1} que queda al eliminar la fila
              1 y la columna 1: <Tex math={String.raw`M_{1,1} \approx ${fmt(value)}`} />.
            </p>
          ),
        complexity: 'O(n^5)',
        complexityNote: 'n² determinantes de orden n − 1, cada uno O(n³).',
      }
    }

    case 'cofactors': {
      const signs = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i + j) % 2 === 0 ? '+' : '-')))
      return {
        formula: String.raw`C_{ij} = (-1)^{i+j} M_{ij}`,
        steps: [
          <>
            Se toma cada menor <Tex math="M_{ij}" /> ya calculado.
          </>,
          <>
            Se le aplica el signo <Tex math="(-1)^{i+j}" />: positivo si <Tex math="i + j" /> es par y negativo si es
            impar.
          </>,
        ],
        example: (
          <>
            {n >= 2 ? (
              <Tex
                block
                math={String.raw`C_{${ij(0, 1)}} = (-1)^{1+2} M_{${ij(0, 1)}} = -\left(${fmt(calc.minors[0][1])}\right) \approx ${fmt(calc.cofactors[0][1])}`}
              />
            ) : (
              <Tex block math={String.raw`C_{11} = (-1)^{1+1} M_{11} = 1`} />
            )}
            <p className="mt-2">Patrón de signos:</p>
            <Tex block math={matrixTex(signs)} />
          </>
        ),
        complexity: 'O(n^2)',
        complexityNote: 'a partir de los menores ya calculados.',
      }
    }

    case 'adjugate':
      return {
        formula: String.raw`\operatorname{adj}(A) = C^{T}, \qquad \operatorname{adj}(A)_{ij} = C_{ji}`,
        steps: [
          'Se transpone la matriz de cofactores: la fila i de C pasa a ser la columna i de la adjunta.',
          ...(calc.isSymmetric
            ? ['Como H es simétrica, su matriz de cofactores también lo es; por eso aquí la adjunta coincide con C.']
            : []),
        ],
        example:
          n >= 2 ? (
            <Tex
              block
              math={String.raw`\operatorname{adj}(${H})_{${ij(0, 1)}} = C_{${ij(1, 0)}} \approx ${fmt(calc.adjugate[0][1])}`}
            />
          ) : (
            <Tex block math={String.raw`\operatorname{adj}(${H})_{11} = C_{11} = 1`} />
          ),
        complexity: 'O(n^2)',
        complexityNote: 'a partir de los cofactores ya calculados.',
      }

    case 'inverse':
      return {
        formula: String.raw`A^{-1} = \frac{\operatorname{adj}(A)}{\det(A)}, \qquad \det(A) \neq 0`,
        steps: [
          'Se calcula det(H) y se comprueba que no sea cero.',
          'Se obtienen los menores, los cofactores y la adjunta, reutilizando los resultados anteriores.',
          'Se divide cada elemento de la adjunta entre el determinante.',
          'Este método se usa por su valor didáctico; para matrices grandes se prefieren métodos como la factorización LU.',
        ],
        example: calc.inverse ? (
          <Tex
            block
            math={String.raw`(${H}^{-1})_{${ij(0, 0)}} = \frac{\operatorname{adj}_{${ij(0, 0)}}}{\det(${H})} \approx \frac{${fmt(calc.adjugate[0][0])}}{${fmt(calc.determinant.value)}} \approx ${fmt(calc.inverse[0][0])}`}
          />
        ) : (
          <p>No disponible: el determinante es cero.</p>
        ),
        complexity: 'O(n^5)',
        complexityNote: 'dominada por el cálculo de los menores.',
      }

    case 'check':
      return {
        formula: String.raw`P = A\,A^{-1}, \qquad E = P - I, \qquad r = \lVert E \rVert_\infty = \max_i \sum_j |e_{ij}|`,
        steps: [
          <>
            Se multiplica H por la inversa calculada:{' '}
            <Tex math={String.raw`P_{ij} = \sum_{k} h_{ik}\,(H^{-1})_{kj}`} />.
          </>,
          'Se resta la identidad para obtener la desviación E.',
          'La norma infinito de E (máxima suma absoluta por fila) resume la desviación en un solo número.',
        ],
        example:
          calc.product && calc.residual ? (
            <>
              <Tex
                block
                math={String.raw`P_{${ij(0, 0)}} = \sum_{k=1}^{${n}} h_{1k}\,(H^{-1})_{k1} \approx ${formatDecimalTex(calc.product[0][0], Math.max(decimals, 10))}`}
              />
              <Tex block math={String.raw`r \approx ${formatDecimalTex(calc.residual, 2)}`} />
            </>
          ) : (
            <p>No disponible sin inversa.</p>
          ),
        complexity: 'O(n^3)',
      }
  }
}

/** Fórmula, pasos y ejemplo con los valores del cálculo realizado (RF-09). */
export function OperationProcedure(props: OperationProcedureProps) {
  const procedure = buildProcedure(props)

  return (
    <div className="space-y-5">
      <Block title="Fórmula">
        <Tex block math={procedure.formula} className="text-blue-950" />
        {procedure.formulaNote && <p className="mt-1 text-sm text-slate-600">{procedure.formulaNote}</p>}
      </Block>
      <Block title="Pasos">
        <ol className="list-decimal space-y-1.5 pl-5">
          {procedure.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </Block>
      <Block title={`Ejemplo con H${subscript(props.calc.order)}`}>
        {procedure.example}
      </Block>
      <Block title="Complejidad">
        <p>
          <Tex math={procedure.complexity} />
          {procedure.complexityNote && <span className="text-slate-600"> — {procedure.complexityNote}</span>}
        </p>
      </Block>
    </div>
  )
}
