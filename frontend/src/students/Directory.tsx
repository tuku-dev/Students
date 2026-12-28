import React from 'react'
import { Icon } from '../components/Icon.tsx'
import type { Student } from '../../../shared/model.ts'
import type { Page, OpenPanel } from './navigation.ts'
import { StudentTable } from './StudentTable.tsx'
const pageSize = 8
export function Directory({
  page,
  students,
  open,
}: {
  page: Page
  students: Student[]
  open: OpenPanel
}) {
  const [query, setQuery] = React.useState('')
  const [course, setCourse] = React.useState('')
  const [offset, setOffset] = React.useState(0)
  const list = students.filter(
    (student) =>
      (!course || student.course === course) &&
      [student.name, student.phone, student._id, student.course]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  return (
    <div className="box">
      <section>
        <h3>
          {page.action !== 'Profile'
            ? page.label + ' records'
            : 'Student directory'}
        </h3>
        <label className="search">
          <Icon k="search" />
          <input
            placeholder="Search students..."
            aria-label="Search students"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOffset(0)
            }}
          />
        </label>
        <select
          aria-label="Course filter"
          value={course}
          onChange={(e) => {
            setCourse(e.target.value)
            setOffset(0)
          }}
        >
          <option value="">All courses</option>
          {Array.from(new Set(students.map((x) => x.course))).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </section>
      <StudentTable
        page={page}
        students={list.slice(offset, offset + pageSize)}
        open={open}
      />
      {!list.length && (
        <center>
          {students.length
            ? 'No matching students'
            : 'Add your first student to get started.'}
        </center>
      )}
      <section className="pager">
        <span>
          Showing {list.length ? offset + 1 : 0}–
          {Math.min(offset + pageSize, list.length)} of {list.length} students
        </span>
        <button disabled={!offset} onClick={() => setOffset(offset - pageSize)}>
          Previous
        </button>
        <button
          disabled={offset + pageSize >= list.length}
          onClick={() => setOffset(offset + pageSize)}
        >
          Next
        </button>
      </section>
    </div>
  )
}
