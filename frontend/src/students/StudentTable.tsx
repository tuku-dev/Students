import { nextInstallment } from '../../../shared/installments.ts'
import { money, date } from '../utils/format.ts'
import React from 'react'
import { Icon } from '../components/Icon.tsx'
import type { Page, OpenPanel } from './navigation.ts'
import { today, due, rate, type Student } from '../../../shared/model.ts'

function FeeStatus({ student }: { student: Student }) {
  if (student.fee === null) return <em className="pending">Fee not set</em>
  const next = nextInstallment(student)
  if (next)
    return (
      <>
        <em className="pending">
          {next.date < today() ? 'Overdue' : 'Installment'} ·{' '}
          {money(next.remaining)}
        </em>
        <small>Due {date(next.date)}</small>
      </>
    )
  return (
    <em className={due(student) ? 'pending' : ''}>
      {due(student) ? 'Pending' : 'Paid'}
    </em>
  )
}

export function StudentTable({
  page,
  students,
  open,
}: {
  page: Page
  students: Student[]
  open: OpenPanel
}) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {[
              'Student',
              'Course',
              page.action === 'Attendance' ? 'Today' : 'Attendance',
              'Progress',
              page.action === 'Result' ? 'Last result' : 'Fee status',
              '',
            ].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((student, i) => (
            <tr key={student._id} onClick={() => open(page.action, student)}>
              <td>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    open('Profile', student)
                  }}
                >
                  <b className={'avatar c' + (i % 5)}>
                    {student.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()}
                  </b>
                  <div>
                    {student.name}
                    <small>ST-{student._id.slice(-6).toUpperCase()}</small>
                  </div>
                </button>
              </td>
              <td>{student.course}</td>
              <td>
                {page.action === 'Attendance'
                  ? student.attendance[today()] || 'Unmarked'
                  : rate(student)}
              </td>
              <td>
                <div className="bar">
                  <div>
                    <i
                      className={
                        student.progress === 100 ? 'complete' : undefined
                      }
                      style={{
                        width: student.progress + '%',
                      }}
                    />
                  </div>
                  {student.progress}%
                </div>
              </td>
              <td>
                {page.action === 'Result' ? (
                  student.results.length ? (
                    student.results[0].score + '/' + student.results[0].total
                  ) : (
                    '—'
                  )
                ) : (
                  <FeeStatus student={student} />
                )}
              </td>
              <td>
                <button aria-label={page.action + ' for ' + student.name}>
                  <Icon k="arrow" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
