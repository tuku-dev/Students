import type { Student } from '../../../shared/model.ts'
export interface StudentStore {
  demo: boolean
  list(): Promise<Student[]>
  find(id: string): Promise<Student | null | undefined>
  // A stale version must never overwrite a newer record.
  save(student: Student, expectedVersion?: number): Promise<boolean>
}
