import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description: string
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-[68ch] text-body">{description}</p>
      {children}
    </header>
  )
}

/** Marcador temporal para las secciones que se implementan en fases posteriores. */
export function PendingSection({ phase, items }: { phase: string; items: string[] }) {
  return (
    <section className="rounded-lg border border-dashed border-line-strong bg-white p-6">
      <p className="text-sm font-medium text-muted">En desarrollo · {phase}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-body">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}
