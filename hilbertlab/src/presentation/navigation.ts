import { BookOpen, Calculator, ChartSpline, FlaskConical, House } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  path: string
  label: string
  description: string
  icon: LucideIcon
}

/** Las cinco páginas de la aplicación (plan, sección 9). */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    path: '/',
    label: 'Inicio',
    description: 'Presentación, objetivos y acceso a los módulos.',
    icon: House,
  },
  {
    path: '/calculadora',
    label: 'Calculadora',
    description: 'Genera Hₙ y calcula determinante, transpuesta, cofactores, adjunta e inversa.',
    icon: Calculator,
  },
  {
    path: '/visualizacion',
    label: 'Visualización',
    description: 'Mapa de calor, superficie 3D y determinante según N.',
    icon: ChartSpline,
  },
  {
    path: '/analisis',
    label: 'Análisis numérico',
    description: 'Redondeo, truncamiento, errores y número de condición.',
    icon: FlaskConical,
  },
  {
    path: '/documentacion',
    label: 'Documentación',
    description: 'Teoría, algoritmos, implementación y manual de usuario.',
    icon: BookOpen,
  },
]
