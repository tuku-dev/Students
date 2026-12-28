import React from 'react'
import { courses, findCourse } from '../../../shared/courses.ts'
import type { Student } from '../../../shared/model.ts'
import { money } from '../utils/format.ts'
export function Catalogue({
  students,
  enroll,
}: {
  students: Student[]
  enroll: (name: string) => void
}) {
  const [query, setQuery] = React.useState('')
  const [stream, setStream] = React.useState('')
  const list = courses.filter(
    (c) =>
      (!stream || c.stream === stream) &&
      [c.name, c.stream, c.topics, c.level]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  const counts = new Map<string, number>()
  for (const student of students) {
    const name = findCourse(student.course)?.name
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  return (
    <div className="box catalogue">
      <section>
        <h3>ASK Academy · {list.length} courses</h3>
        <input
          type="search"
          aria-label="Search courses"
          placeholder="Search courses or topics"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter by stream"
          value={stream}
          onChange={(e) => setStream(e.target.value)}
        >
          <option value="">All streams</option>
          {Array.from(new Set(courses.map((c) => c.stream))).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </section>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                'Course',
                'Duration',
                'Monthly fee',
                'Total fee',
                'Enrolled',
                '',
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.name}>
                <td>
                  <details>
                    <summary>{c.name}</summary>
                    <small>
                      {c.stream} · {c.level}
                    </small>
                    <p>{c.topics}</p>
                    <p>
                      <b>Outcome</b> — {c.outcome}
                    </p>
                    <p>
                      <b>Prerequisite</b> — {c.prerequisite}
                    </p>
                  </details>
                </td>
                <td>{c.months} months</td>
                <td>{c.monthly === null ? 'Not listed' : money(c.monthly)}</td>
                <td>
                  <b>{money(c.total)}</b>
                  {c.provisional && <small>Provisional</small>}
                </td>
                <td>{counts.get(c.name) ?? 0}</td>
                <td>
                  <button
                    className="primary"
                    aria-label={'Enroll in ' + c.name}
                    onClick={() => enroll(c.name)}
                  >
                    Enroll
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!list.length && <center>No courses match your search.</center>}
    </div>
  )
}
