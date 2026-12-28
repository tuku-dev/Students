import {
  createSchedule,
  maxInstallments,
} from '../../../shared/installments.ts'
import { findCourse } from '../../../shared/courses.ts'
import { randomUUID } from 'node:crypto'
import { today, due, type Student } from '../../../shared/model.ts'
export function change(
  old: Student | undefined,
  data: Record<string, string>,
  id: string,
): Student {
  function check(ok: boolean, msg: string) {
    if (!ok) throw new Error(msg)
  }
  function field(k: string) {
    const v = String(data[k] ?? '').trim()
    check(!!v && v.length <= 80, 'Enter a valid ' + k)
    return v
  }
  function num(k: string, max: number, min = 0) {
    const n = Number(field(k))
    check(Number.isInteger(n) && n >= min && n <= max, 'Invalid ' + k)
    return n
  }
  function date() {
    const d = field('date')
    check(
      /^\d{4}-\d\d-\d\d$/.test(d) &&
        Number.isFinite(Date.parse(d)) &&
        new Date(d).toISOString().startsWith(d) &&
        d <= today() &&
        d >= (old?.joined ?? '1900-01-01'),
      'Check the date',
    )
    return d
  }
  function recordPayment(student: Student, optional: boolean) {
    const amount =
      optional && !String(data.amount ?? '').trim()
        ? 0
        : num('amount', 1e8, optional ? 0 : 1)
    if (!amount) return
    check(
      student.fee !== null,
      'Enter the course fee before recording a payment',
    )
    const balance = due(student) - amount
    check(balance >= 0, 'Payment exceeds the outstanding fee')
    student.payments.unshift({
      id: old ? id : randomUUID(),
      date: date(),
      amount,
      method: field('method'),
      balance,
    })
  }
  if (!old) {
    check(data.action === 'Enroll', 'Student unavailable')
    const phone = field('phone').replace(/[ +()-]/g, '')
    check(/^\d{10,15}$/.test(phone), 'Use 10–15 phone digits')
    const name = field('course')
    const course = findCourse(name)
    const student: Student = {
      _id: id,
      name: field('name'),
      phone: phone.length === 10 ? '91' + phone : phone,
      course: course?.name ?? name,
      joined: date(),
      fee:
        data.fee === undefined
          ? (course?.total ?? null)
          : String(data.fee ?? '').trim()
            ? num('fee', 1e8)
            : null,
      progress: 0,
      attendance: {},
      payments: [],
      results: [],
      version: 0,
    }
    recordPayment(student, true)
    if (data.installmentCount !== undefined || data.firstDue !== undefined) {
      student.installments = createSchedule(
        due(student),
        num('installmentCount', maxInstallments, 1),
        field('firstDue'),
        student.joined,
      )
    }
    return student
  }
  const s = structuredClone(old)
  s.version++
  switch (data.action) {
    case 'Attendance':
      check(['Present', 'Absent'].includes(data.status), 'Invalid status')
      s.attendance[date()] = data.status
      break
    case 'Payment': {
      const settingFee = s.fee === null
      if (settingFee) s.fee = num('fee', 1e8)
      recordPayment(s, settingFee)
      break
    }
    case 'Progress':
      s.progress = num('progress', 100)
      break
    case 'Result': {
      const total = num('total', 100000, 1)
      s.results.unshift({
        date: date(),
        title: field('title'),
        score: num('score', total),
        total,
      })
      break
    }
    default:
      throw Error('Unknown action')
  }
  return s
}
