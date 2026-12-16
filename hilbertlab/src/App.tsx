import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './presentation/components/layout/AppLayout'
import { NotFoundPage } from './presentation/pages/NotFoundPage'
import { SettingsProvider } from './presentation/state/SettingsProvider'

// Las páginas se cargan al visitarlas: la carga inicial no incluye KaTeX, el motor
// matemático ni, más adelante, Plotly (plan, sección 4.1).
const HomePage = lazy(() => import('./presentation/pages/HomePage').then((m) => ({ default: m.HomePage })))
const CalculatorPage = lazy(() =>
  import('./presentation/pages/CalculatorPage').then((m) => ({ default: m.CalculatorPage })),
)
const VisualizationPage = lazy(() =>
  import('./presentation/pages/VisualizationPage').then((m) => ({ default: m.VisualizationPage })),
)
const AnalysisPage = lazy(() =>
  import('./presentation/pages/AnalysisPage').then((m) => ({ default: m.AnalysisPage })),
)
const DocumentationPage = lazy(() =>
  import('./presentation/pages/DocumentationPage').then((m) => ({ default: m.DocumentationPage })),
)

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="calculadora" element={<CalculatorPage />} />
            <Route path="visualizacion" element={<VisualizationPage />} />
            <Route path="analisis" element={<AnalysisPage />} />
            <Route path="documentacion" element={<DocumentationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  )
}
