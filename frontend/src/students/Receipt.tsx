import { nextInstallment } from '../../../shared/installments.ts'
import React from 'react'
import type { Student } from '../../../shared/model.ts'
import { date, money } from '../utils/format.ts'
import type { OpenPanel } from './navigation.ts'
export function Receipt({
  student,
  payment,
  open,
}: {
  student: Student
  payment: Student['payments'][number]
  open: OpenPanel
}) {
  const next = nextInstallment(student, payment.balance)
  const message = [
    'Classfolio • Payment receipt',
    payment.id,
    date(payment.date),
    student.name,
    student.course,
    'Received ' + money(payment.amount) + ' via ' + payment.method,
    'Balance after payment ' + money(payment.balance),
    ...(next
      ? [
          'Next installment: ' +
            money(next.remaining) +
            ' due ' +
            date(next.date),
        ]
      : []),
  ].join('\n')
  return (
    <>
      <pre>{message}</pre>
      <section>
        <button onClick={() => open('Profile')}>Back</button>
        <button onClick={() => window.print()}>Print / PDF</button>
        <a
          className="primary"
          target="_blank"
          rel="noreferrer"
          href={
            'https://wa.me/' +
            (student._id.startsWith('demo') ? '' : student.phone) +
            '?text=' +
            encodeURIComponent(message)
          }
        >
          Share on WhatsApp
        </a>
      </section>
    </>
  )
}
