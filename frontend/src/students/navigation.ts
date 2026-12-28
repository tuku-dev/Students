import type { Student } from '../../../shared/model.ts'
export const pages = [
  {
    label: 'Students',
    action: 'Profile',
    description: 'Manage enrollment, fees and academic progress.',
  },
  {
    label: 'Attendance',
    action: 'Attendance',
    description: 'Select a student to mark or correct daily attendance.',
  },
  {
    label: 'Payments',
    action: 'Payment',
    description: 'Record payments and share receipts from student profiles.',
  },
  {
    label: 'Progress',
    action: 'Progress',
    description: 'Update progress to 100% to complete a course.',
  },
  {
    label: 'Exam results',
    action: 'Result',
    description: 'Select a student to add an exam score.',
  },
] as const
export type Page = (typeof pages)[number]
export type Panel = Page['action'] | 'Enroll' | 'Receipt' | ''
export type OpenPanel = (
  panel: Panel,
  student?: Student,
  receiptIndex?: number,
) => void

export const coursePage = {
  label: 'Courses',
  description:
    'Select a course name for details or enroll a student at the listed fee.',
  action: 'Courses',
} as const
export type Section = Page | typeof coursePage | null
