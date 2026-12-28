import React from 'react'
import { today, type Student } from '../../../shared/model.ts'
import { date } from '../utils/format.ts'
export function AttendanceChart({ students }: { students: Student[] }) {
  const [range, setRange] = React.useState(7)
  const end = Date.parse(today())
  const days = Array.from({ length: range }, (_, i) => {
    const day = new Date(end - (range - 1 - i) * 86400000)
      .toISOString()
      .slice(0, 10)
    const entries = students.map((s) => s.attendance[day])
    return {
      day,
      present: entries.filter((v) => v === 'Present').length,
      absent: entries.filter((v) => v === 'Absent').length,
    }
  })
  const peak = Math.max(...days.map((d) => d.present + d.absent))
  return (
    <section className="panel">
      <div className="panel-title">
        <h3>Attendance overview</h3>
        <select
          value={range}
          onChange={(e) => setRange(Number(e.target.value))}
          aria-label="Attendance period"
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      {peak === 0 ? (
        <div className="empty">No attendance recorded for this period.</div>
      ) : (
        <>
          <div className="plot">
            {days.map(({ day, present, absent }, i) => {
              const label =
                date(day) + ': ' + present + ' present, ' + absent + ' absent'
              return (
                <div
                  className="column"
                  key={day}
                  tabIndex={0}
                  aria-label={label}
                >
                  <div className="stack">
                    {present + absent > 0 && <b>{present + absent}</b>}
                    <div
                      className="absent"
                      style={{ height: (absent / peak) * 100 + '%' }}
                    />
                    <div
                      className="present"
                      style={{ height: (present / peak) * 100 + '%' }}
                    />
                  </div>
                  <small>
                    {range === 7 || i % Math.ceil(range / 7) === 0
                      ? date(day).slice(0, -5)
                      : ''}
                  </small>
                  <span className="tooltip">{label}</span>
                </div>
              )
            })}
          </div>
          <div className="legend">
            <span>
              <i className="present" />
              Present
            </span>
            <span>
              <i className="absent" />
              Absent
            </span>
          </div>
        </>
      )}
    </section>
  )
}
