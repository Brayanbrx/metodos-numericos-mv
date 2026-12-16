import katex from 'katex'
import { useMemo } from 'react'

interface TexProps {
  math: string
  /** Fórmula en bloque (centrada y en su propia línea). */
  block?: boolean
  className?: string
}

/** Fórmula renderizada con KaTeX. La fuente TeX la escribe el código de la aplicación, no el usuario. */
export function Tex({ math, block = false, className = '' }: TexProps) {
  const html = useMemo(
    () => katex.renderToString(math, { displayMode: block, throwOnError: false }),
    [math, block],
  )

  if (block) {
    return (
      <div className={`overflow-x-auto overflow-y-hidden py-1 ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
    )
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
