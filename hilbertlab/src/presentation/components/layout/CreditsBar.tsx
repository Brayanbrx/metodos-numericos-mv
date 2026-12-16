import { CREDITS } from '../../credits'

/** Franja superior con la materia, el docente y el estudiante, como en la portada de un trabajo. */
export function CreditsBar() {
  const student = CREDITS.studentCode ? `${CREDITS.student} (${CREDITS.studentCode})` : CREDITS.student

  return (
    <div className="border-b border-line bg-white">
      <ul
        aria-label="Datos académicos"
        className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-0.5 px-4 py-2 text-sm text-muted sm:px-8"
      >
        <li>
          {CREDITS.course} · {CREDITS.group}
        </li>
        <li>Docente: {CREDITS.teacher}</li>
        <li className="font-medium text-body">{student}</li>
      </ul>
    </div>
  )
}
