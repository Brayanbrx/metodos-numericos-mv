import type { ReadonlyMatrix } from '../../../domain/matrix.types'

/**
 * Tinta y colores de los gráficos. Escalas tomadas de una paleta validada:
 * secuencial de un solo tono (azul, claro → oscuro) para valores positivos,
 * divergente azul ↔ rojo con gris neutro en el cero para valores con signo.
 */
export const CHART = {
  surface: '#ffffff',
  ink: '#191919',
  inkSecondary: '#666666',
  grid: '#e7e7e7',
  axis: '#c2c2c2',
  series: '#257de0',
  /** Acento de la interfaz (--color-accent): solo para el orden N seleccionado. */
  highlight: '#b13c11',
  font: '"IBM Plex Sans Variable", "IBM Plex Sans", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, Consolas, monospace',
} as const

export const SEQUENTIAL_SCALE: [number, string][] = [
  [0, '#cce3fd'],
  [0.5, '#338ced'],
  [1, '#0e3d7e'],
]

/** Negativos en rojo, cero en gris, positivos en azul (el mismo azul que la escala secuencial). */
export const DIVERGING_SCALE: [number, string][] = [
  [0, '#9e1c1d'],
  [0.25, '#ec4647'],
  [0.5, '#efefef'],
  [0.75, '#338ced'],
  [1, '#0e3d7e'],
]

export function axis(title: string) {
  return {
    title: { text: title, font: { color: CHART.inkSecondary, size: 13 } },
    tickfont: { color: CHART.inkSecondary },
    gridcolor: CHART.grid,
    linecolor: CHART.axis,
    zerolinecolor: CHART.axis,
    showline: true,
  }
}

/** Conversión a number solo para dibujar: no vuelve al motor matemático (plan, sección 4.1). */
export function toChartMatrix(matrix: ReadonlyMatrix): number[][] {
  return matrix.map((row) => row.map((value) => value.toNumber()))
}

/** signo(v) · log₁₀|v|: permite ver a la vez entradas de órdenes de magnitud muy distintos. */
export function toSignedLog(values: number[][]): number[][] {
  return values.map((row) => row.map((v) => (v === 0 ? 0 : Math.sign(v) * Math.log10(Math.abs(v)))))
}
