import React from 'react'
import { today, due, type Student } from '../../../shared/model.ts'
import { money } from '../utils/format.ts'
import type { Panel, OpenPanel } from './navigation.ts'
export type FormProps = {
  student?: Student
  panel: Panel
  open: OpenPanel
  busy: boolean
  error: string
  save: React.FormEventHandler<HTMLFormElement>
}
export function StudentForm({
  student,
  panel,
  open,
  busy,
  error,
  save,
}: FormProps) {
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
            <input name="course" required maxLength={80} />
          </label>
          <label>
            Total fee (₹)
            <input name="fee" type="number" min="0" required />
          </label>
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
      {panel === 'Payment' && student && (
        <>
          <label>
            Amount (balance {money(due(student))})
            <input
              type="number"
              name="amount"
              min="1"
              max={due(student)}
              required
            />
          </label>
          <label>
            Method
            <select name="method">
              <option>UPI</option>
              <option>Cash</option>
              <option>Card</option>
              <option>Bank transfer</option>
            </select>
          </label>
        </>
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
            ? 'Save & generate receipt'
            : student
              ? 'Save changes'
              : 'Enroll student'}
        </button>
      </section>
    </form>
  )
}
