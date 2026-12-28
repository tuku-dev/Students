import React from 'react'
import {
  createSchedule,
  installmentStatus,
  monthFrom,
  maxInstallments,
} from '../../../shared/installments.ts'
import { today, type Student } from '../../../shared/model.ts'
import { money, date } from '../utils/format.ts'

export function PlanFields({
  balance,
  joined,
  months,
  deposit,
}: {
  balance: number
  joined: string
  months?: number
  deposit: boolean
}) {
  const [enabled, setEnabled] = React.useState(false)
  const [count, setCount] = React.useState(String(months ?? 3))
  const [first, setFirst] = React.useState<string>()
  const start = first ?? (joined && deposit ? monthFrom(joined, 1) : joined)
  const available = Number.isInteger(balance) && balance > 0
  let preview
  if (enabled && available && joined && start && count) {
    try {
      preview = createSchedule(balance, Number(count), start, joined)
    } catch (error) {
      preview = (error as Error).message
    }
  }
  return (
    <div className="plan">
      <label className="plan-toggle">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
        />
        Pay in monthly installments
      </label>
      {enabled && (
        <>
          <small>
            {available
              ? 'Split ' + money(balance) + ' remaining after registration.'
              : 'Enter a course fee and leave a balance to schedule.'}
          </small>
          <div className="plan-options">
            <label>
              Installments
              <input
                type="number"
                name="installmentCount"
                min="1"
                max={
                  available
                    ? Math.min(balance, maxInstallments)
                    : maxInstallments
                }
                required
                value={count}
                onChange={(e) => setCount(e.target.value)}
              />
            </label>
            <label>
              First due date
              <input
                name="firstDue"
                type="date"
                required
                min={joined}
                value={start}
                onChange={(e) => setFirst(e.target.value)}
              />
            </label>
          </div>
          {typeof preview === 'string' ? (
            <p role="alert">{preview}</p>
          ) : (
            preview && (
              <ol className="schedule">
                {preview.map((row, i) => (
                  <li key={row.date}>
                    <span>
                      #{i + 1} · {date(row.date)}
                    </span>
                    <b>{money(row.amount)}</b>
                  </li>
                ))}
              </ol>
            )
          )}
        </>
      )}
    </div>
  )
}

export function PlanHistory({ student }: { student: Student }) {
  const rows = installmentStatus(student)
  if (!rows.length) return null
  const day = today()
  return (
    <>
      <h4>
        Monthly installments · {rows.filter((row) => !row.remaining).length} of{' '}
        {rows.length} paid
      </h4>
      <ol className="schedule">
        {rows.map(({ date: dayDue, amount, remaining }, i) => (
          <li key={dayDue}>
            <span>
              #{i + 1} · {date(dayDue)}
              <small>
                {money(amount - remaining)} of {money(amount)} paid
              </small>
            </span>
            <b className={remaining && dayDue < day ? 'late' : ''}>
              {!remaining
                ? 'Paid'
                : money(remaining) +
                  (dayDue < day
                    ? ' overdue'
                    : dayDue === day
                      ? ' due today'
                      : ' left')}
            </b>
          </li>
        ))}
      </ol>
    </>
  )
}
