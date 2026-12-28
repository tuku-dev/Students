import { PlanFields } from './Installments.tsx'
import { nextInstallment } from '../../../shared/installments.ts'
import { date } from '../utils/format.ts'
import React from 'react'
import { due, type Student } from '../../../shared/model.ts'
import { money } from '../utils/format.ts'

export function PaymentFields({
  student,
  suggestedFee,
  joined,
  months,
}: {
  student?: Student
  suggestedFee?: number
  joined: string
  months?: number
}) {
  const [fee, setFee] = React.useState(suggestedFee?.toString() ?? '')
  const next = student && nextInstallment(student)
  const [amount, setAmount] = React.useState(next?.remaining.toString() ?? '')
  const balance = student && student.fee !== null ? due(student) : null
  const paying = Number(amount) > 0
  return (
    <>
      {balance === null && (
        <label>
          Course fee (₹){!student && ' · optional'}
          <input
            type="number"
            name="fee"
            min="0"
            max="100000000"
            required={!!student || paying}
            value={fee}
            onChange={(e) => setFee(e.target.value)}
          />
          {!student && (
            <small>Leave blank to set later. Enter 0 for a free course.</small>
          )}
        </label>
      )}
      {next && (
        <div className="summary">
          Next installment · {money(next.remaining)} due {date(next.date)}
          <small>Adjust the amount to make a partial or advance payment.</small>
        </div>
      )}
      <label>
        {balance === null
          ? 'Amount paid (₹) · optional'
          : 'Amount (balance ' + money(balance) + ')'}
        <input
          type="number"
          name="amount"
          min={balance === null ? 0 : 1}
          max={balance ?? (fee || undefined)}
          required={balance !== null}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>
      {(paying || balance !== null) && (
        <label>
          Payment method
          <select name="method">
            <option>UPI</option>
            <option>Cash</option>
            <option>Card</option>
            <option>Bank transfer</option>
          </select>
        </label>
      )}
      {!student && (
        <PlanFields
          balance={Number(fee) - Number(amount)}
          joined={joined}
          months={months}
          deposit={paying}
        />
      )}
    </>
  )
}
