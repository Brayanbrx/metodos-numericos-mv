import { createContext, useContext } from 'react'

export type DisplayFormat = 'fraction' | 'decimal'

/** Opciones de decimales mostrados. No cambian la precisión de cálculo (60 dígitos). */
export const DISPLAY_DECIMAL_OPTIONS = [2, 4, 6, 8, 10, 15, 20, 30] as const
export const DEFAULT_DISPLAY_DECIMALS = 6

/** Parámetros compartidos entre páginas (plan, sección 5.4): un contexto pequeño, sin Redux. */
export interface SettingsContextValue {
  order: number
  displayFormat: DisplayFormat
  displayDecimals: number
  setOrder: (order: number) => void
  setDisplayFormat: (format: DisplayFormat) => void
  setDisplayDecimals: (decimals: number) => void
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useSettings debe usarse dentro de SettingsProvider.')
  return value
}
