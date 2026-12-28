import { courses, findCourse } from '../../../shared/courses.ts'
import { money } from '../utils/format.ts'
import React from 'react'
import { today, type Student } from '../../../shared/model.ts'
import { PaymentFields } from './PaymentFields.tsx'
import type { Panel, OpenPanel } from './navigation.ts'
export type FormProps = {
  initialCourse?: string
  student?: Student
  panel: Panel
  open: OpenPanel
  busy: boolean
  error: string
  save: React.FormEventHandler<HTMLFormElement>
}
export function StudentForm({
  student,
  initialCourse = '',
  panel,
  open,
  busy,
  error,
  save,
}: FormProps) {
  const [courseName, setCourseName] = React.useState(initialCourse)
  const course = findCourse(student?.course ?? courseName)
  const [day, setDay] = React.useState(today)
  return (
    <form key={panel} onSubmit={save}>
      {!student && (
        <>
          <label>
            Full name
            <input name="name" required maxLength={80} />
          </label>
          <label>
            WhatsApp number (India +91 by default)
            <input name="phone" type="tel" required />
          </label>
          <label>
            Course
            <select
              required
              name={courseName === 'custom' ? undefined : 'course'}
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
            >
              <option value="">Select a course</option>
              {courses.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
              <option value="custom">Other course</option>
            </select>
            {course && (
              <small>
                {course.months} months · {money(course.total)} total
                {course.provisional ? ' (provisional)' : ''}
              </small>
            )}
          </label>
          {courseName === 'custom' && (
            <label>
              Course name
              <input name="course" required maxLength={80} />
            </label>
          )}
        </>
      )}
      {panel !== 'Progress' && (
        <label>
          {student ? 'Date' : 'Joining date'}
          <input
            type="date"
            name="date"
            required
            value={day}
            onChange={(e) => setDay(e.target.value)}
            min={student?.joined}
            max={today()}
          />
        </label>
      )}
      {panel === 'Attendance' && (
        <label>
          Status
          <select
            key={day}
            name="status"
            defaultValue={student?.attendance[day]}
          >
            <option>Present</option>
            <option>Absent</option>
          </select>
        </label>
      )}
      {panel === 'Progress' && (
        <label>
          Progress (100% completes the course)
          <input
            type="number"
            name="progress"
            min="0"
            max="100"
            defaultValue={student?.progress}
            required
          />
        </label>
      )}
      {(panel === 'Enroll' || panel === 'Payment') && (
        <PaymentFields
          key={course?.name ?? courseName}
          student={student}
          suggestedFee={course?.total}
          joined={day}
          months={course?.months}
        />
      )}
      {panel === 'Result' && (
        <>
          <label>
            Exam name
            <input name="title" required />
          </label>
          <label>
            Marks obtained
            <input type="number" min="0" name="score" required />
          </label>
          <label>
            Maximum marks
            <input
              type="number"
              min="1"
              name="total"
              required
              defaultValue="100"
            />
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <section>
        <button
          type="button"
          disabled={busy}
          onClick={() => open(student ? 'Profile' : '')}
        >
          Cancel
        </button>
        <button className="primary" disabled={busy}>
          {panel === 'Payment'
            ? student?.fee === null
              ? 'Save fee and any payment'
              : 'Save & generate receipt'
            : student
              ? 'Save changes'
              : 'Enroll student'}
        </button>
      </section>
    </form>
  )
}
