import type { StudentStore } from './StudentStore.ts'
import { change } from '../students/change.ts'
import { today, type Student } from '../../../shared/model.ts'
export function createDemoStore(): StudentStore {
  const memory = new Map<string, Student>()
  const names = [
    'Aarav Sharma',
    'Priya Patel',
    'Rohan Das',
    'Ananya Singh',
    'Kabir Mehta',
    'Diya Roy',
    'Arjun Kumar',
    'Isha Gupta',
    'Dev Shah',
    'Neha Joshi',
    'Aditya Rao',
    'Sara Khan',
  ]
  names.forEach((name, i) => {
    const s = change(
      undefined,
      {
        action: 'Enroll',
        name,
        phone: '0000000000',
        course: [
          'Web Development',
          'Graphic Design',
          'Data Science',
          'UI/UX Design',
        ][i % 4],
        date: '2025-01-01',
        fee: '25000',
      },
      'demo' + (101 + i),
    )
    s.progress = [75, 45, 100, 60, 85, 30, 100, 55, 40, 70, 90, 20][i]
    // Keep historical examples confined to the in-memory demo.
    for (let offset = 1; offset < 14; offset++) {
      const day = new Date(Date.parse(today()) - offset * 86400000)
        .toISOString()
        .slice(0, 10)
      if ((i + offset * 3) % 13 < 10 - (offset % 3)) {
        s.attendance[day] = (i + offset) % 5 === 0 ? 'Absent' : 'Present'
      }
    }
    if (i < 10) s.attendance[today()] = i === 4 ? 'Absent' : 'Present'
    memory.set(
      s._id,
      i % 3 === 1
        ? s
        : change(
            s,
            {
              action: 'Payment',
              date: today(),
              amount: '25000',
              method: 'UPI',
            },
            'sample' + i,
          ),
    )
  })

  return {
    demo: true,
    async list() {
      return [...memory.values()]
    },
    async find(id) {
      return memory.get(id)
    },
    async save(student, expectedVersion) {
      if (memory.get(student._id)?.version !== expectedVersion) return false
      memory.set(student._id, student)
      return true
    },
  }
}
