import { describe, expect, it } from 'vitest'
import { NAV_ITEMS } from '../src/presentation/navigation'

describe('navegación (F0)', () => {
  it('define las cinco rutas del plan', () => {
    expect(NAV_ITEMS.map((item) => item.path)).toEqual([
      '/',
      '/calculadora',
      '/visualizacion',
      '/analisis',
      '/documentacion',
    ])
  })

  it('cada ruta tiene etiqueta, descripción e icono', () => {
    for (const item of NAV_ITEMS) {
      expect(item.label.trim()).not.toBe('')
      expect(item.description.trim()).not.toBe('')
      expect(item.icon).toBeDefined()
    }
  })
})
