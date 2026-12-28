import React from 'react'
import type { Student } from '../../../shared/model.ts'
const palette = [
  'var(--navy)',
  'var(--accent)',
  'var(--blue)',
  'var(--gold)',
  '#9b59b6',
  '#b5c2cd',
]
export function CourseChart({ students }: { students: Student[] }) {
  const counts = new Map<string, number>()
  for (const { course } of students)
    counts.set(course, (counts.get(course) ?? 0) + 1)
  const groups = [...counts].sort((a, b) => b[1] - a[1])
  if (groups.length > 6)
    groups.push([
      'Other courses',
      groups.splice(5).reduce((sum, [, count]) => sum + count, 0),
    ])
  let angle = 0
  const stops = groups.map(([, count], i) => {
    const start = angle
    angle += (360 * count) / students.length
    return palette[i] + ' ' + start + 'deg ' + angle + 'deg'
  })
  return (
    <section className="panel">
      <div className="panel-title">
        <h3>Course enrollment</h3>
      </div>
      {students.length ? (
        <div className="distribution">
          <div
            className="ring"
            style={{ background: 'conic-gradient(' + stops.join(',') + ')' }}
          >
            <div>
              <b>{students.length}</b>
              <small>Students</small>
            </div>
          </div>
          <ul>
            {groups.map(([course, count], i) => (
              <li key={i}>
                <i style={{ background: palette[i] }} />
                <span>{course}</span>
                <b>{count}</b>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="empty">Add a student to see enrollment by course.</div>
      )}
    </section>
  )
}
