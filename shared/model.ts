import type { Installment } from './installments.ts'
export type Student = {
  _id: string
  name: string
  phone: string
  course: string
  joined: string
  fee: number | null
  installments?: Installment[]
  progress: number
  attendance: Record<string, string>
  payments: {
    id: string
    date: string
    amount: number
    method: string
    balance: number
  }[]
  results: { date: string; title: string; score: number; total: number }[]
  version: number
}
export const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(
    new Date(),
  )
export const due = (s: Student) =>
  (s.fee ?? 0) - s.payments.reduce((a, p) => a + p.amount, 0)
export const rate = (s: Student) => {
  const days = Object.values(s.attendance)
  return days.length
    ? Math.round(
        (days.filter((x) => x === 'Present').length * 100) / days.length,
      ) + '%'
    : '—'
}
