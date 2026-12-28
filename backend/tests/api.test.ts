import {
  installmentStatus,
  nextInstallment,
} from '../../shared/installments.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { due, rate, today } from '../../shared/model.ts'
import { createApp } from '../src/app.ts'

const server = await createApp(3000, true)

function request(
  body: unknown,
  status = 200,
  origin = 'http://127.0.0.1:5173',
): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = Object.assign(Readable.from([JSON.stringify(body)]), {
      method: 'POST',
      url: '/api',
      headers: {
        host: '127.0.0.1:3000',
        origin,
        'content-type': 'application/json',
      },
    })
    server.emit('request', req, {
      setHeader() {},
      writeHead(n: number) {
        if (n !== status) reject(Error('Unexpected status ' + n))
      },
      end(data: string) {
        resolve(JSON.parse(data))
      },
    })
  })
}
const enrollment = {
  action: 'Enroll',
  date: today(),
  fee: 500,
  name: 'Test Student',
  course: 'Math',
  phone: '9000000000',
}
test('enrollment validates date and phone and restricts browser origins', async () => {
  await request({ ...enrollment, phone: '123' }, 400)
  await request({ ...enrollment, date: '2025-02-30' }, 400)
  await request(enrollment, 403, 'https://example.org')
  const s = await request(enrollment)
  assert.equal(s.phone, '919000000000')
})
test('attendance corrections replace the day and stale edits fail', async () => {
  const s = await request(enrollment)
  const mark = {
    action: 'Attendance',
    date: today(),
    id: s._id,
    version: 0,
    status: 'Absent',
  }
  assert.equal(rate(await request(mark)), '0%')
  await request(mark, 409)
  const corrected = await request({ ...mark, version: 1, status: 'Present' })
  assert.equal(rate(corrected), '100%')
  assert.equal(Object.keys(corrected.attendance).length, 1)
})
test('partial payments preserve receipt balances and prevent overpayment', async () => {
  const s = await request(enrollment)
  const pay = {
    action: 'Payment',
    date: today(),
    id: s._id,
    version: 0,
    amount: 300,
    method: 'Cash',
  }
  const a = await request(pay)
  assert.equal(due(a), 200)
  await request({ ...pay, version: 1 }, 400)
  const b = await request({ ...pay, version: 1, amount: 200 })
  assert.equal(due(b), 0)
  assert.equal(b.payments[1].balance, 200)
  assert.notEqual(b.payments[1].id, b.payments[0].id)
})
test('exam scores and course completion respect limits', async () => {
  const s = await request(enrollment)
  const exam = {
    action: 'Result',
    date: today(),
    id: s._id,
    version: 0,
    title: 'Final',
    total: 50,
    score: 51,
  }
  await request(exam, 400)
  const a = await request({ ...exam, score: 40 })
  assert.equal(a.results[0].score, 40)
  const update = { action: 'Progress', id: s._id, version: 1, progress: 100 }
  await request({ ...update, progress: 101 }, 400)
  assert.equal((await request(update)).progress, 100)
})
test('enrollment accepts an unset fee and allows setting it later', async () => {
  for (const fee of [undefined, '']) {
    const s = await request({ ...enrollment, fee, amount: '' })
    assert.equal(s.fee, null)
    assert.deepEqual(s.payments, [])
    const updated = await request({
      action: 'Payment',
      id: s._id,
      version: s.version,
      fee: 500,
    })
    assert.equal(due(updated), 500)
    assert.deepEqual(updated.payments, [])
  }
})
test('enrollment only issues a receipt for a valid positive payment', async () => {
  const free = await request({ ...enrollment, fee: 0, amount: 0 })
  assert.equal(free.fee, 0)
  assert.deepEqual(free.payments, [])
  const paid = await request({ ...enrollment, amount: 150, method: 'Cash' })
  assert.equal(paid.payments.length, 1)
  assert.equal(paid.payments[0].balance, 350)
  assert.equal(due(paid), 350)
  for (const fee of ['', 0, 100])
    await request({ ...enrollment, fee, amount: 150, method: 'Cash' }, 400)
})
test('catalogue fees use the course total and allow deliberate overrides', async () => {
  const data = { ...enrollment, course: 'BCC', fee: undefined }
  const enrolled = await request({ ...data, amount: 600, method: 'Cash' })
  assert.equal(enrolled.course, 'Basic Computer Course (BCC)')
  assert.equal(enrolled.fee, 2400)
  assert.equal(due(enrolled), 1800)
  assert.equal(enrolled.payments[0].balance, 1800)
  assert.equal((await request({ ...data, fee: '' })).fee, null)
  assert.equal((await request({ ...data, fee: 0 })).fee, 0)
  assert.equal((await request({ ...data, fee: 2100 })).fee, 2100)
  await request({ ...data, amount: 2401, method: 'UPI' }, 400)
})
test('monthly installments preserve total and month-end dates without requiring a deposit', async () => {
  const student = await request({
    ...enrollment,
    date: '2024-01-31',
    installmentCount: 3,
    firstDue: '2024-01-31',
  })
  assert.deepEqual(student.installments, [
    { date: '2024-01-31', amount: 167 },
    { date: '2024-02-29', amount: 167 },
    { date: '2024-03-31', amount: 166 },
  ])
  assert.deepEqual(student.payments, [])
  assert.equal(due(student), 500)
})
test('deposit, partial, advance and final payments settle oldest installments first', async () => {
  const student = await request({
    ...enrollment,
    amount: 100,
    method: 'Cash',
    installmentCount: 2,
    firstDue: today(),
  })
  assert.equal(nextInstallment(student)?.remaining, 200)
  const payment = {
    action: 'Payment',
    method: 'UPI',
    id: student._id,
    date: today(),
  }
  const partial = await request({ ...payment, version: 0, amount: 70 })
  assert.equal(nextInstallment(partial)?.remaining, 130)
  const advance = await request({ ...payment, version: 1, amount: 180 })
  assert.deepEqual(
    installmentStatus(advance).map((i) => i.remaining),
    [0, 150],
  )
  const final = await request({ ...payment, version: 2, amount: 150 })
  assert.equal(nextInstallment(final), undefined)
  assert.equal(
    nextInstallment(final, partial.payments[0].balance)?.remaining,
    130,
  )
  assert.equal(due(final), 0)
})
test('invalid installment schedules cannot enroll a student', async () => {
  const plan = {
    ...enrollment,
    date: '2024-01-01',
    installmentCount: 2,
    firstDue: '2024-02-01',
  }
  for (const invalid of [
    { fee: '' },
    { fee: 1 },
    { amount: 500, method: 'UPI' },
    { firstDue: '2023-12-31' },
    { firstDue: '2024-02-30' },
    { installmentCount: 0 },
    { installmentCount: 2.5 },
    { installmentCount: 37 },
  ])
    await request({ ...plan, ...invalid }, 400)
})
