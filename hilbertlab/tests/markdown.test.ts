import source from '../docs/DOCUMENTACION.md?raw'
import { describe, expect, it } from 'vitest'
import { renderDocument, slugify } from '../src/presentation/docs/markdown'

describe('documentación en Markdown', () => {
  it('genera anclas sin tildes ni signos', () => {
    expect(slugify('7. Algoritmos')).toBe('7-algoritmos')
    expect(slugify('Introducción y número de condición')).toBe('introduccion-y-numero-de-condicion')
  })

  it('omite el título principal e indexa los capítulos', () => {
    const { html, toc } = renderDocument('# Título\n\n## 1. Introducción\n\nTexto.\n\n### Detalle\n\n## 2. Objetivos\n')
    expect(html).not.toContain('Título')
    expect(toc).toEqual([
      { id: '1-introduccion', text: '1. Introducción' },
      { id: '2-objetivos', text: '2. Objetivos' },
    ])
    expect(html).toContain('<h3 id="detalle">')
  })

  it('dibuja fórmulas en línea y en bloque con KaTeX', () => {
    const { html } = renderDocument('La entrada $H_{ij}$ vale:\n\n$$\nH_{ij} = \\frac{1}{i+j-1}\n$$\n')
    expect(html).toContain('class="katex"')
    expect(html).toContain('class="doc-math"')
    expect(html).toContain('katex-display')
    // El guion bajo de la fórmula no se convierte en cursiva de Markdown.
    expect(html).not.toContain('<em>')
  })

  it('no confunde un precio o un número con una fórmula', () => {
    const { html } = renderDocument('Cuesta $5 y luego $10.')
    expect(html).not.toContain('katex')
  })

  it('la documentación del proyecto se procesa sin errores de KaTeX', () => {
    const { html, toc } = renderDocument(source)
    expect(toc.length).toBe(14)
    expect(html).not.toContain('katex-error')
  })
})
