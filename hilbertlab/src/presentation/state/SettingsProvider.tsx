import { useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_APPROX_DECIMALS, DEFAULT_ORDER } from '../../application/limits'
import { DEFAULT_DISPLAY_DECIMALS, SettingsContext, type ApproximationMode, type DisplayFormat } from './settings'

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState(DEFAULT_ORDER)
  const [displayFormat, setDisplayFormat] = useState<DisplayFormat>('fraction')
  const [displayDecimals, setDisplayDecimals] = useState(DEFAULT_DISPLAY_DECIMALS)
  const [approxMode, setApproxMode] = useState<ApproximationMode>('round')
  const [approxDecimals, setApproxDecimals] = useState(DEFAULT_APPROX_DECIMALS)

  const value = useMemo(
    () => ({
      order,
      displayFormat,
      displayDecimals,
      approxMode,
      approxDecimals,
      setOrder,
      setDisplayFormat,
      setDisplayDecimals,
      setApproxMode,
      setApproxDecimals,
    }),
    [order, displayFormat, displayDecimals, approxMode, approxDecimals],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
