import { due, type Student } from './model.ts'

export type Installment = { date: string; amount: number }
export const maxInstallments = 36

// Anchor every date to the original day so February does not shift March.
export function monthFrom(start: string, offset: number) {
  const [year, month, day] = start.split('-').map(Number)
  const lastDay = new Date(Date.UTC(year, month + offset, 0)).getUTCDate()
  return new Date(Date.UTC(year, month - 1 + offset, Math.min(day, lastDay)))
    .toISOString()
    .slice(0, 10)
}

export function createSchedule(
  balance: number,
  count: number,
  first: string,
  joined: string,
): Installment[] {
  if (!Number.isInteger(balance) || balance <= 0)
    throw Error('Enter a course fee with an outstanding balance.')
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > maxInstallments ||
    count > balance
  )
    throw Error('Choose a valid number of installments of at least ₹1 each.')
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(first) ||
    first < joined ||
    monthFrom(first, 0) !== first ||
    monthFrom(first, count - 1).length !== 10
  )
    throw Error('Choose a valid first due date on or after joining.')
  return Array.from({ length: count }, (_, index) => ({
    date: monthFrom(first, index),
    amount: Math.floor(balance / count) + (index < balance % count ? 1 : 0),
  }))
}

// Use the receipt balance when showing historical installments.
export function installmentStatus(student: Student, balance = due(student)) {
  const plan = student.installments ?? []
  let paid = plan.reduce((total, row) => total + row.amount, 0) - balance
  return plan.map((row) => {
    const applied = Math.max(0, Math.min(paid, row.amount))
    paid -= applied
    return { ...row, remaining: row.amount - applied }
  })
}
export function nextInstallment(student: Student, balance = due(student)) {
  return installmentStatus(student, balance).find((row) => row.remaining > 0)
}
