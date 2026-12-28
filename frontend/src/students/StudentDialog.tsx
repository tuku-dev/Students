import React from 'react'
import { Icon } from '../components/Icon.tsx'
import { date } from '../utils/format.ts'
import { StudentForm, type FormProps } from './StudentForm.tsx'
import { Profile } from './Profile.tsx'
import { Receipt } from './Receipt.tsx'
export function StudentDialog(props: FormProps & { receiptIndex: number }) {
  const { student, panel, open, busy, receiptIndex } = props
  const payment = student?.payments[receiptIndex]
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal()
      }}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) open('')
      }}
    >
      <section>
        <h2>
          {panel === 'Enroll'
            ? 'Add student'
            : panel === 'Receipt'
              ? 'Payment receipt'
              : panel === 'Profile'
                ? 'Student dashboard'
                : panel}
        </h2>
        <button disabled={busy} aria-label="Close" onClick={() => open('')}>
          <Icon k="close" />
        </button>
      </section>
      {panel === 'Receipt' && student && payment ? (
        <Receipt student={student} payment={payment} open={open} />
      ) : (
        <>
          {student && (
            <>
              <h3>
                {student.name} · {student.course}
              </h3>
              <span>
                +{student.phone} · Joined {date(student.joined)}
              </span>
            </>
          )}
          {panel === 'Profile' && student ? (
            <Profile student={student} open={open} />
          ) : (
            <StudentForm key={panel} {...props} />
          )}
        </>
      )}
    </dialog>
  )
}
