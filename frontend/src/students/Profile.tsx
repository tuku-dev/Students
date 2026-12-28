import { PlanHistory } from './Installments.tsx'
import React from 'react'
import { Icon } from '../components/Icon.tsx'
import { date, money } from '../utils/format.ts'
import { due, rate, type Student } from '../../../shared/model.ts'
import { pages, type OpenPanel } from './navigation.ts'
export function Profile({
  student,
  open,
}: {
  student: Student
  open: OpenPanel
}) {
  return (
    <>
      <div className="summary">
        Attendance {rate(student)} ·{' '}
        {student.progress === 100
          ? 'Completed'
          : student.progress + '% complete'}
        <br />
        {student.fee === null ? (
          'Fee not set'
        ) : (
          <>
            Due {money(due(student))} of {money(student.fee)}
          </>
        )}
      </div>
      <section>
        {pages.slice(1).map(({ action: a }) => (
          <button
            className="profile-action"
            key={a}
            disabled={a === 'Payment' && student.fee !== null && !due(student)}
            onClick={() => open(a)}
          >
            {a === 'Payment' && student.fee === null ? 'Set fee' : a}
          </button>
        ))}
      </section>
      <PlanHistory student={student} />
      <h4>Payment receipts</h4>
      {!student.payments.length
        ? 'No payments yet'
        : student.payments.map((r, i) => (
            <button
              className="row"
              key={r.id}
              onClick={() => open('Receipt', student, i)}
            >
              {date(r.date)} · {r.method} · {money(r.amount)} <Icon k="arrow" />
            </button>
          ))}
      <h4>Exam results</h4>
      {!student.results.length
        ? 'No results yet'
        : student.results.map((r, i) => (
            <div key={i}>
              {date(r.date)} · {r.title} · {r.score}/{r.total}
            </div>
          ))}
      <h4>Attendance history</h4>
      {!Object.keys(student.attendance).length
        ? 'No attendance yet'
        : Object.entries(student.attendance)
            .sort()
            .reverse()
            .map(([d, v]) => (
              <div key={d}>
                {date(d)} · {v}
              </div>
            ))}
    </>
  )
}
