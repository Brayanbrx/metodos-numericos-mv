/**
 * Límites del orden de la matriz. Están en un módulo sin dependencias para que la interfaz
 * pueda usarlos sin cargar Decimal.js ni el motor matemático.
 * El límite 10 es una decisión práctica de rendimiento (plan, sección 3.2).
 */
export const MIN_ORDER = 1
export const MAX_ORDER = 10
export const DEFAULT_ORDER = 4
