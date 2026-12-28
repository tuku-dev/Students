import type { Student } from '../../../shared/model.ts'
import type { Panel } from './navigation.ts'
const api = 'http://127.0.0.1:3000/api'

export async function loadStudents(): Promise<{
  students: Student[]
  demo: boolean
}> {
  const response = await fetch(api)
  if (!response.ok) throw Error('Failed to load students')
  return response.json()
}
export async function saveStudent(
  action: Panel,
  student: Student | undefined,
  form: FormData,
): Promise<Student> {
  const response = await fetch(api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...Object.fromEntries(form),
      action,
      id: student?._id,
      version: student?.version,
    }),
  })
  const result = await response.json()
  if (!response.ok) throw new RequestError(result)
  return result
}
export class RequestError extends Error {}
