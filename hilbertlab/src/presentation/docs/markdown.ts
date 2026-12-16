import katex from 'katex'
import { Marked, type Token, type TokenizerAndRendererExtension, type Tokens } from 'marked'

export interface TocEntry {
  id: string
  text: string
}

export interface RenderedDocument {
  html: string
  /** Capítulos (encabezados de nivel 2) para el índice lateral. */
  toc: TocEntry[]
}

/** «7. Algoritmos» → «7-algoritmos»: sin tildes ni signos, apto para un ancla. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function tex(math: string, displayMode: boolean): string {
  return katex.renderToString(math, { displayMode, throwOnError: false, output: 'html' })
}

/** Fórmula en bloque: $$ … $$ en líneas propias. */
const blockMath: TokenizerAndRendererExtension = {
  name: 'blockMath',
  level: 'block',
  start: (src) => src.indexOf('$$'),
  tokenizer(src) {
    const match = /^\$\$([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(src)
    if (match) return { type: 'blockMath', raw: match[0], text: match[1].trim() }
    return undefined
  },
  renderer: (token) => `<div class="doc-math">${tex(token.text as string, true)}</div>\n`,
}

/** Fórmula en línea: $ … $ dentro de un párrafo. No reconoce $$ ni un $ seguido de un dígito. */
const inlineMath: TokenizerAndRendererExtension = {
  name: 'inlineMath',
  level: 'inline',
  start: (src) => src.indexOf('$'),
  tokenizer(src) {
    const match = /^\$(?!\$)((?:\\.|[^\\$\n])+?)\$(?!\d)/.exec(src)
    if (match) return { type: 'inlineMath', raw: match[0], text: match[1] }
    return undefined
  },
  renderer: (token) => tex(token.text as string, false),
}

/**
 * Convierte la documentación en Markdown a HTML con las fórmulas ya dibujadas por KaTeX.
 * Omite el título de nivel 1 (la página ya tiene el suyo) y da un id a cada encabezado
 * para poder enlazarlo desde el índice.
 */
export function renderDocument(markdown: string): RenderedDocument {
  const toc: TocEntry[] = []
  const used = new Map<string, number>()
  const uniqueId = (text: string) => {
    const base = slugify(text) || 'seccion'
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    return count === 0 ? base : `${base}-${count + 1}`
  }

  const marked = new Marked({
    gfm: true,
    extensions: [blockMath, inlineMath],
    renderer: {
      heading({ tokens, depth, text }: Tokens.Heading) {
        const id = uniqueId(text)
        if (depth === 2) toc.push({ id, text })
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`
      },
    },
  })

  const tokens = marked.lexer(markdown)
  const body = tokens.filter((token: Token) => !(token.type === 'heading' && (token as Tokens.Heading).depth === 1))
  const html = marked.parser(Object.assign(body, { links: tokens.links }))
  return { html, toc }
}
