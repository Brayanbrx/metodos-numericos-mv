interface MatrixTableProps {
  cells: readonly (readonly string[])[]
  /** Nombre accesible de la tabla, por ejemplo «Matriz de Hilbert H₄». */
  label: string
  /** Celda destacada (índices desde 0), por ejemplo la del ejemplo del procedimiento. */
  highlight?: { row: number; col: number }
  /** Sombrea la diagonal principal. */
  diagonal?: boolean
}

/** Tabla de una matriz con índices de fila y columna desde 1. Se desplaza horizontalmente si no cabe. */
export function MatrixTable({ cells, label, highlight, diagonal = false }: MatrixTableProps) {
  const cols = cells[0]?.length ?? 0

  return (
    <div
      className="w-fit max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-blue-900"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className="border-collapse font-mono text-sm tabular-nums">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="bg-slate-50 text-xs text-slate-500">
            <th scope="col" className="w-10 px-2 py-1.5 font-medium">
              <span className="sr-only">Fila \ columna</span>
            </th>
            {Array.from({ length: cols }, (_, j) => (
              <th key={j} scope="col" className="px-3 py-1.5 text-right font-medium">
                {j + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cells.map((row, i) => (
            <tr key={i} className="border-t border-slate-100">
              <th scope="row" className="bg-slate-50 px-2 py-1.5 text-center text-xs font-medium text-slate-500">
                {i + 1}
              </th>
              {row.map((cell, j) => {
                const isHighlight = highlight?.row === i && highlight?.col === j
                const isDiagonal = diagonal && i === j
                return (
                  <td
                    key={j}
                    className={`min-w-16 whitespace-nowrap px-4 py-1.5 text-right ${
                      isHighlight
                        ? 'bg-amber-100 font-semibold text-amber-950 outline-2 -outline-offset-2 outline-amber-400'
                        : isDiagonal
                          ? 'bg-blue-50 text-blue-950'
                          : 'text-slate-800'
                    }`}
                  >
                    {cell}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
