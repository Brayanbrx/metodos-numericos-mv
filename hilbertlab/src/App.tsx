import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from './presentation/components/layout/AppLayout'
import { HomePage } from './presentation/pages/HomePage'
import { CalculatorPage } from './presentation/pages/CalculatorPage'
import { VisualizationPage } from './presentation/pages/VisualizationPage'
import { AnalysisPage } from './presentation/pages/AnalysisPage'
import { DocumentationPage } from './presentation/pages/DocumentationPage'
import { NotFoundPage } from './presentation/pages/NotFoundPage'

export default function App() {
  return (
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
  )
}
