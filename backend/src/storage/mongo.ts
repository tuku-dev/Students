import type { StudentStore } from './StudentStore.ts'
import type { Student } from '../../../shared/model.ts'
export async function connectMongo(): Promise<StudentStore> {
  const { MongoClient } = await import('mongodb')
  const client = new MongoClient(
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/classfolio',
  )
  await client.connect()

  const students = client.db().collection<Student>('students')
  return {
    demo: false,
    list: () => students.find().toArray(),
    find: (_id) => students.findOne({ _id }),
    async save(student, expectedVersion) {
      if (expectedVersion === undefined) {
        await students.insertOne(student)
        return true
      }
      const result = await students.replaceOne(
        { _id: student._id, version: expectedVersion },
        student,
      )
      return result.matchedCount === 1
    },
  }
}
