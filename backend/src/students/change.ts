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
  if (!old) {
    check(data.action === 'Enroll', 'Student unavailable')
    const phone = field('phone').replace(/[ +()-]/g, '')
    check(/^\d{10,15}$/.test(phone), 'Use 10–15 phone digits')
    return {
      _id: id,
      name: field('name'),
      phone: phone.length === 10 ? '91' + phone : phone,
      course: field('course'),
      joined: date(),
      fee: num('fee', 1e8),
      progress: 0,
      attendance: {},
      payments: [],
      results: [],
      version: 0,
    }
  }
  const s = structuredClone(old)
  s.version++
  switch (data.action) {
    case 'Attendance':
      check(['Present', 'Absent'].includes(data.status), 'Invalid status')
      s.attendance[date()] = data.status
      break
    case 'Payment': {
      const amount = num('amount', due(s), 1)
      s.payments.unshift({
        id,
        date: date(),
        amount,
        method: field('method'),
        balance: due(s) - amount,
      })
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
