import { useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_ORDER } from '../../application/limits'
import { DEFAULT_DISPLAY_DECIMALS, SettingsContext, type DisplayFormat } from './settings'

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [order, setOrder] = useState(DEFAULT_ORDER)
  const [displayFormat, setDisplayFormat] = useState<DisplayFormat>('fraction')
  const [displayDecimals, setDisplayDecimals] = useState(DEFAULT_DISPLAY_DECIMALS)

  const value = useMemo(
    () => ({ order, displayFormat, displayDecimals, setOrder, setDisplayFormat, setDisplayDecimals }),
    [order, displayFormat, displayDecimals],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
