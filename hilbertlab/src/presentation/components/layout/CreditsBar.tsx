import type { LucideIcon } from 'lucide-react'
import { BookOpen, GraduationCap, UserRound } from 'lucide-react'
import { CREDITS } from '../../credits'

function Item({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <Icon className="size-4 shrink-0 text-blue-900" aria-hidden="true" />
      <span className="text-slate-500">{label}:</span>
      <span className="font-medium text-slate-800">{value}</span>
    </li>
  )
}

/** Franja superior con la materia, el docente y el estudiante. */
export function CreditsBar() {
  const student = CREDITS.studentCode ? `${CREDITS.student} · ${CREDITS.studentCode}` : CREDITS.student

  return (
    <div className="border-b border-slate-200 bg-white">
      <ul
        aria-label="Datos académicos"
        className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 text-sm sm:px-8"
      >
        <Item icon={BookOpen} label="Materia" value={`${CREDITS.course} · ${CREDITS.group}`} />
        <Item icon={GraduationCap} label="Docente" value={CREDITS.teacher} />
        <Item icon={UserRound} label="Estudiante" value={student} />
      </ul>
    </div>
  )
}
