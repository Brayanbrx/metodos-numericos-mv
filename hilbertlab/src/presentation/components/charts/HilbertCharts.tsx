import Plotly from 'plotly.js-dist-min'
import type { Config, Data, Layout } from 'plotly.js-dist-min'
import createPlotlyComponent from 'react-plotly.js/factory'
import type { DeterminantPoint } from '../../../application/visualization-data'
import { formatFraction, formatSignificantText } from '../../format'
import { CHART, DIVERGING_SCALE, SEQUENTIAL_SCALE, axis, toSignedLog } from './chart-theme'

// Este módulo es el único que importa Plotly (≈ 4,7 MB): la página lo carga en diferido.
const Plot = createPlotlyComponent(Plotly)

const STATIC_CONFIG: Partial<Config> = { displaylogo: false, displayModeBar: false, responsive: true }

function baseLayout(overrides: Partial<Layout>): Partial<Layout> {
  return {
    autosize: true,
    paper_bgcolor: CHART.surface,
    plot_bgcolor: CHART.surface,
    font: { family: CHART.font, color: CHART.ink, size: 13 },
    hoverlabel: { bgcolor: '#ffffff', bordercolor: CHART.axis, font: { color: CHART.ink, family: CHART.font } },
    ...overrides,
  }
}

export type MatrixKind = 'original' | 'inverse'
export type ColorScale = 'linear' | 'log'

export interface MatrixChartProps {
  /** Valores formateados con la precisión de presentación, para el tooltip. */
  cells: string[][]
  /** Valores numéricos para dibujar (conversión solo para el gráfico). */
  values: number[][]
  kind: MatrixKind
  /** Texto dentro de cada celda (fracciones o enteros); se omite si la matriz es grande. */
  cellLabels?: string[][]
}

/** Mapa de calor (RF-10): filas hacia abajo como en la matriz, valor en el tooltip y en las celdas pequeñas. */
export function MatrixHeatmap({ cells, values, kind, cellLabels, scale }: MatrixChartProps & { scale: ColorScale }) {
  const n = values.length
  const signed = kind === 'inverse'
  const z = scale === 'log' ? toSignedLog(values) : values
  const colorTitle =
    scale === 'log' ? (signed ? 'signo · log₁₀|valor|' : 'log₁₀ valor') : 'valor'
  const ticks = Array.from({ length: n }, (_, k) => k + 1)

  const data: Data[] = [
    {
      type: 'heatmap',
      x: ticks,
      y: ticks,
      z,
      text: (cellLabels ?? cells) as unknown as string[],
      customdata: cells as unknown as string[],
      hovertemplate: 'Fila %{y}, columna %{x}<br>Valor: %{customdata}<extra></extra>',
      texttemplate: cellLabels ? '%{text}' : '',
      textfont: { family: CHART.mono, size: n <= 4 ? 14 : 12 },
      colorscale: signed ? DIVERGING_SCALE : SEQUENTIAL_SCALE,
      zmid: signed ? 0 : undefined,
      xgap: 2,
      ygap: 2,
      colorbar: { title: { text: colorTitle, side: 'right' }, thickness: 12, outlinewidth: 0, tickfont: { color: CHART.inkSecondary } },
    } as Data,
  ]

  return (
    <Plot
      data={data}
      layout={baseLayout({
        height: 440,
        margin: { l: 56, r: 24, t: 16, b: 56 },
        xaxis: { ...axis('Columna j'), tickvals: ticks, side: 'bottom', constrain: 'domain', showgrid: false },
        yaxis: { ...axis('Fila i'), tickvals: ticks, autorange: 'reversed', scaleanchor: 'x', showgrid: false },
      })}
      config={STATIC_CONFIG}
      useResizeHandler
      style={{ width: '100%' }}
    />
  )
}

/** Superficie 3D (RF-11): X = columna, Y = fila, Z = valor; los puntos marcados son los datos reales. */
export function MatrixSurface({ cells, values, kind }: MatrixChartProps) {
  const n = values.length
  const ticks = Array.from({ length: n }, (_, k) => k + 1)
  const signed = kind === 'inverse'
  const points = values.flatMap((row, i) => row.map((value, j) => ({ x: j + 1, y: i + 1, z: value, text: cells[i][j] })))

  const data: Data[] = [
    {
      type: 'surface',
      x: ticks,
      y: ticks,
      z: values,
      colorscale: signed ? DIVERGING_SCALE : SEQUENTIAL_SCALE,
      cmid: signed ? 0 : undefined,
      opacity: 0.92,
      hoverinfo: 'skip',
      showscale: true,
      colorbar: { title: { text: 'valor', side: 'right' }, thickness: 12, outlinewidth: 0, len: 0.7 },
      contours: { z: { show: false } },
    } as Data,
    {
      type: 'scatter3d',
      mode: 'markers',
      x: points.map((p) => p.x),
      y: points.map((p) => p.y),
      z: points.map((p) => p.z),
      text: points.map((p) => p.text),
      marker: { size: 4, color: CHART.ink, line: { color: '#ffffff', width: 1 } },
      hovertemplate: 'Fila %{y}, columna %{x}<br>Valor: %{text}<extra></extra>',
      showlegend: false,
    } as Data,
  ]

  return (
    <Plot
      data={data}
      layout={baseLayout({
        height: 520,
        margin: { l: 0, r: 0, t: 8, b: 0 },
        scene: {
          xaxis: { title: { text: 'Columna j' }, tickvals: ticks, gridcolor: CHART.grid, color: CHART.inkSecondary },
          yaxis: { title: { text: 'Fila i' }, tickvals: ticks, gridcolor: CHART.grid, color: CHART.inkSecondary },
          zaxis: { title: { text: 'Valor' }, gridcolor: CHART.grid, color: CHART.inkSecondary },
          camera: { eye: { x: 1.6, y: -1.6, z: 0.9 } },
          aspectmode: 'cube',
        },
      })}
      config={{ displaylogo: false, responsive: true, modeBarButtonsToRemove: ['toImage'] }}
      useResizeHandler
      style={{ width: '100%' }}
    />
  )
}

/**
 * det(Hₙ) frente a N (RF-12), con eje Y logarítmico: los valores reales, ninguno redondeado a cero.
 * El punto del orden seleccionado se destaca y se rotula; el resto se consulta en el tooltip.
 */
export function DeterminantChart({ series, current }: { series: DeterminantPoint[]; current: number }) {
  const hover = series.map(
    (p) => `${formatSignificantText(p.determinant, 7)}<br>Exacto: ${formatFraction(p.exact)}`,
  )
  const selected = series.find((p) => p.order === current)

  const data: Data[] = [
    {
      type: 'scatter',
      mode: 'lines+markers',
      x: series.map((p) => p.order),
      y: series.map((p) => p.determinant.toNumber()),
      text: hover,
      hovertemplate: 'N = %{x}<br>det(H<sub>N</sub>) ≈ %{text}<extra></extra>',
      line: { color: CHART.series, width: 2 },
      marker: { color: CHART.series, size: 8, line: { color: CHART.surface, width: 2 } },
      showlegend: false,
    },
  ]
  if (selected) {
    data.push({
      type: 'scatter',
      mode: 'markers',
      x: [selected.order],
      y: [selected.determinant.toNumber()],
      hoverinfo: 'skip',
      marker: { color: CHART.seriesStrong, size: 13, line: { color: CHART.surface, width: 2 } },
      showlegend: false,
    })
  }

  return (
    <Plot
      data={data}
      layout={baseLayout({
        height: 400,
        margin: { l: 72, r: 24, t: 16, b: 56 },
        xaxis: { ...axis('Orden N'), tickvals: series.map((p) => p.order), zeroline: false },
        yaxis: { ...axis('det(Hₙ), escala logarítmica'), type: 'log', exponentformat: 'power', dtick: 10 },
        annotations: selected
          ? [
              {
                x: selected.order,
                y: Math.log10(selected.determinant.toNumber()),
                text: `N = ${selected.order}: ${formatSignificantText(selected.determinant, 3)}`,
                showarrow: true,
                arrowhead: 0,
                arrowcolor: CHART.axis,
                ax: selected.order > 6 ? -70 : 60,
                ay: -32,
                font: { color: CHART.ink, size: 12 },
                bgcolor: CHART.surface,
              },
            ]
          : [],
      })}
      config={STATIC_CONFIG}
      useResizeHandler
      style={{ width: '100%' }}
    />
  )
}
