/**
 * Límites de los parámetros. Están en un módulo sin dependencias para que la interfaz
 * pueda usarlos sin cargar Decimal.js ni el motor matemático.
 */

/** Orden de la matriz. El límite 10 es una decisión práctica de rendimiento (plan, sección 3.2). */
export const MIN_ORDER = 1
export const MAX_ORDER = 10
export const DEFAULT_ORDER = 4

/** Decimales a los que se redondean o truncan las entradas en el análisis (plan, sección 7.1). */
export const MIN_APPROX_DECIMALS = 1
export const MAX_APPROX_DECIMALS = 12
export const DEFAULT_APPROX_DECIMALS = 4
