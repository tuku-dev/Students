import { Catalogue } from '../src/courses/Catalogue.tsx'
import { courses } from '../../shared/courses.ts'
import React from 'react'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { AttendanceChart } from '../src/dashboard/AttendanceChart.tsx'
import { CourseChart } from '../src/dashboard/CourseChart.tsx'
import { App } from '../src/app.tsx'
import { Directory } from '../src/students/Directory.tsx'
import { StudentDialog } from '../src/students/StudentDialog.tsx'
import { pages } from '../src/students/navigation.ts'
import app from '../../package.json' with { type: 'json' }
import { today, type Student } from '../../shared/model.ts'

const student: Student = {
  _id: 'abc123',
  name: 'Test Student',
  phone: '910000000000',
  course: 'Math',
  joined: today(),
  fee: 500,
  progress: 100,
  attendance: { [today()]: 'Present' },
  payments: [
    { id: 'inv1', date: today(), amount: 300, method: 'Cash', balance: 200 },
  ],
  results: [{ date: today(), title: 'Final', score: 40, total: 50 }],
  version: 1,
}
const props = {
  open: () => {},
  save: () => {},
  busy: false,
  error: '',
  receiptIndex: 0,
  student,
}
test('header shows the app version and directory has an empty state', () => {
  const html = render(<App />)
  assert.ok(html.includes('class="version">v' + app.version))
  assert.match(html, /Add your first student/)
})
test('directory shows daily attendance and last result on their respective pages', () => {
  const table = (index: number) =>
    render(
      <Directory students={[student]} page={pages[index]} open={props.open} />,
    )
  assert.match(table(1), />Present</)
  assert.match(table(4), /40\/50/)
})
test('student profile and receipt show the recorded balance', () => {
  const profile = render(<StudentDialog {...props} panel="Profile" />)
  assert.match(profile, /Completed/)
  assert.match(profile, /Due ₹200/)
  const receipt = render(<StudentDialog {...props} panel="Receipt" />)
  assert.match(receipt, /Balance after payment ₹200/)
  assert.ok(receipt.includes('https://wa.me/' + student.phone))
})
test('each form exposes the appropriate input', () => {
  for (const [panel, field] of [
    ['Enroll', 'phone'],
    ['Attendance', 'status'],
    ['Payment', 'amount'],
    ['Progress', 'progress'],
    ['Result', 'score'],
  ] as const) {
    const html = render(
      <StudentDialog
        {...props}
        panel={panel}
        student={panel === 'Enroll' ? undefined : student}
      />,
    )
    assert.ok(html.includes('name="' + field + '"'), panel)
  }
})
test('dashboard distinguishes absences from unmarked days', () => {
  const students = [
    student,
    { ...student, attendance: { [today()]: 'Absent' } },
    { ...student, attendance: {} },
  ]
  const html = render(<AttendanceChart students={students} />)
  assert.match(html, /1 present, 1 absent/)
  assert.match(
    render(<AttendanceChart students={[]} />),
    /No attendance recorded/,
  )
})
test('course distribution groups students by course', () => {
  const html = render(
    <CourseChart
      students={[student, student, { ...student, course: 'History' }]}
    />,
  )
  assert.match(html, /Math<\/span><b>2/)
  assert.match(html, /History<\/span><b>1/)
  assert.match(render(<CourseChart students={[]} />), /Add a student/)
})
test('enrollment leaves both fee and payment optional and unset fees editable', () => {
  const html = render(
    <StudentDialog {...props} panel="Enroll" student={undefined} />,
  )
  for (const name of ['fee', 'amount']) {
    const field = html.match(
      new RegExp('<input[^>]*name="' + name + '"[^>]*>'),
    )?.[0]
    assert.ok(field)
    assert.doesNotMatch(field, /required/)
  }
  const unset = { ...student, fee: null, payments: [] }
  const profile = render(
    <StudentDialog {...props} student={unset} panel="Profile" />,
  )
  assert.match(profile, /Set fee/)
  const table = render(
    <Directory students={[unset]} page={pages[0]} open={props.open} />,
  )
  assert.match(table, /Fee not set/)
  assert.doesNotMatch(table, />Paid</)
})

test('course catalogue displays total fees and only published monthly rates', () => {
  const html = render(<Catalogue students={[]} enroll={() => {}} />)
  assert.equal(courses.length, 12)
  assert.equal(new Set(courses.map((c) => c.name)).size, courses.length)
  for (const course of courses) {
    assert.ok(html.includes(course.name))
    if (course.monthly !== null)
      assert.equal(course.monthly * course.months, course.total)
  }
  assert.match(html, /₹5,800/)
  assert.match(html, /Not listed/)
  assert.match(html, /Provisional/)
})
test('enroll from a course preselects the full fee without requiring payment', () => {
  const html = render(
    <StudentDialog
      {...props}
      student={undefined}
      initialCourse="Basic Computer Course (BCC)"
      panel="Enroll"
    />,
  )
  assert.match(html, /<option[^>]*selected[^>]*>Basic Computer Course/)
  assert.match(html, /<input[^>]*name="fee"[^>]*value="2400"/)
  assert.doesNotMatch(html, /<input[^>]*name="amount"[^>]*required/)
})
test('optional plans show the next installment on profile, payment and receipt', () => {
  const registration = render(
    <StudentDialog {...props} student={undefined} panel="Enroll" />,
  )
  assert.match(registration, /Pay in monthly installments/)
  assert.doesNotMatch(registration, /name="firstDue"/)
  const enrolled = {
    ...student,
    installments: [
      { date: '2024-01-01', amount: 100 },
      { date: '2024-02-01', amount: 100 },
    ],
  }
  const dialog = (panel: 'Profile' | 'Payment' | 'Receipt') =>
    render(<StudentDialog {...props} student={enrolled} panel={panel} />)
  assert.match(dialog('Profile'), /₹100 overdue/)
  assert.match(dialog('Payment'), /name="amount"[^>]*value="100"/)
  assert.match(dialog('Receipt'), /Next installment: ₹100 due 1 Jan 2024/)
})
