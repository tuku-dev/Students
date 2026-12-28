import React, { useState, useEffect } from 'react'
import type { Student } from '../../../shared/model.ts'
import { loadStudents, saveStudent, RequestError } from './api.ts'
import type { Panel, OpenPanel } from './navigation.ts'
export function useStudents() {
  const [students, setStudents] = useState<Student[]>([])
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dialog, setDialog] = useState<{
    panel: Panel
    student?: Student
    receiptIndex: number
  }>({ panel: '', receiptIndex: 0 })
  useEffect(() => {
    loadStudents()
      .then((data) => {
        setStudents(data.students)
        setDemo(data.demo)
      })
      .catch(() =>
        setError('Unable to load students. Check the server and reload.'),
      )
  }, [])
  const open: OpenPanel = (
    panel,
    student = dialog.student,
    receiptIndex = 0,
  ) => {
    setError('')
    setDialog({
      panel,
      student: panel && panel !== 'Enroll' ? student : undefined,
      receiptIndex,
    })
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    try {
      const { panel, student } = dialog
      const saved = await saveStudent(
        panel,
        student,
        new FormData(event.currentTarget),
      )
      setStudents((current) =>
        student
          ? current.map((item) => (item._id === saved._id ? saved : item))
          : [saved, ...current],
      )
      const received = saved.payments.length > (student?.payments.length ?? 0)
      open(received ? 'Receipt' : 'Profile', saved)
    } catch (error) {
      setError(
        error instanceof RequestError
          ? error.message
          : 'Connection lost. Reload before retrying.',
      )
    } finally {
      setBusy(false)
    }
  }
  return { students, demo, dialog: { ...dialog, open, busy, error, save } }
}
