import React from 'react'
import { Icon } from '../components/Icon.tsx'
import { today, due, type Student } from '../../../shared/model.ts'
import { money } from '../utils/format.ts'
import { pages, type Page } from '../students/navigation.ts'
export function Metrics({
  students,
  select,
}: {
  students: Student[]
  select: (page: Page) => void
}) {
  const day = today()
  const metrics = [
    {
      icon: 'Students',
      label: 'Total students',
      value: students.length,
      detail: new Set(students.map((s) => s.course)).size + ' courses',
    },
    {
      icon: 'Attendance',
      label: 'Present today',
      value: students.filter((s) => s.attendance[day] === 'Present').length,
      detail: students.filter((s) => !s.attendance[day]).length + ' unmarked',
    },
    {
      icon: 'coin',
      label: 'Fees outstanding',
      value: money(students.reduce((sum, s) => sum + due(s), 0)),
      detail: students.filter((s) => due(s) > 0).length + ' pending',
    },
    {
      icon: 'cap',
      label: 'Completed',
      value: students.filter((s) => s.progress === 100).length,
      detail: students.filter((s) => s.progress < 100).length + ' in progress',
    },
  ]
  return (
    <div className="metrics">
      {metrics.map(({ icon, label, value, detail }, i) => (
        <button key={label} onClick={() => select(pages[i])}>
          <span>
            <Icon k={icon} />
            {label}
          </span>
          <b>{value}</b>
          <small>{detail}</small>
        </button>
      ))}
    </div>
  )
}
