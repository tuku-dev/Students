import React from 'react'
import { Icon } from '../components/Icon.tsx'
import { today } from '../../../shared/model.ts'
import { date } from '../utils/format.ts'
import app from '../../../package.json' with { type: 'json' }
export function Header({
  title,
  toggle,
  expanded,
}: {
  title: string
  toggle: () => void
  expanded: boolean
}) {
  return (
    <header>
      <button
        aria-label="Toggle navigation"
        aria-controls="navigation"
        aria-expanded={expanded}
        onClick={toggle}
      >
        <Icon k="menu" />
      </button>
      <b>{title}</b>
      <span className="right">
        <Icon k="Attendance" />
        {date(today())}
        <span className="version">v{app.version}</span>
      </span>
    </header>
  )
}
