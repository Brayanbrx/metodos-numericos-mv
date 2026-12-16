/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Plotly (≈ 4,7 MB minificado) va en su propio chunk y solo se descarga al abrir
    // Visualización; los demás chunks están por debajo de 300 kB. El límite cubre ese
    // chunk sin ocultar el crecimiento de los demás por encima de él.
    chunkSizeWarningLimit: 4800,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
})
