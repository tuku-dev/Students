import { createServer } from 'node:http'

import { randomUUID } from 'node:crypto'
import { change } from './change.ts'
import { today, type Student } from '../../shared/model.ts'
const demo = process.argv.includes('--demo')
const memory = new Map<string, Student>()
async function connect() {
  const { MongoClient } = await import('mongodb')
  const client = new MongoClient(
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/classfolio',
  )
  await client.connect()
  return client.db().collection<Student>('students')
}
const db = demo ? null : await connect()
if (demo) {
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
}
const port = Number(process.env.PORT || 3000)
export const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  function send(code: number, value: unknown) {
    res.writeHead(code, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(value))
  }
  try {
    if (
      !['localhost:' + port, '127.0.0.1:' + port].includes(
        req.headers.host || '',
      )
    )
      return send(403, 'Local only')
    const origin = req.headers.origin
    if (origin) {
      if (!['http://localhost:5173', 'http://127.0.0.1:5173'].includes(origin))
        return send(403, 'Unknown origin')
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.setHeader('Access-Control-Allow-Methods', 'POST,GET')
      if (req.method === 'OPTIONS') {
        res.writeHead(204)
        return res.end()
      }
    }
    if (req.url !== '/api') return send(404, 'Missing')
    if (req.method === 'GET')
      return send(200, {
        demo,
        students: db ? await db.find().toArray() : [...memory.values()],
      })
    if (
      req.method !== 'POST' ||
      req.headers['content-type'] !== 'application/json'
    )
      return send(400, 'Invalid request')
    let raw = ''
    req.setEncoding('utf8')
    for await (const part of req) {
      raw += part
      if (raw.length > 5000) return send(413, 'Too large')
    }
    let s: Student
    let data
    try {
      data = JSON.parse(raw)
    } catch {
      return send(400, 'Invalid JSON')
    }
    if (!data || typeof data !== 'object' || Array.isArray(data))
      return send(400, 'Invalid payload')
    const id = String(data.id || '')
    const old = id
      ? db
        ? await db.findOne({ _id: id })
        : memory.get(id)
      : undefined
    if (id && (!old || old.version !== data.version))
      return send(409, 'Record changed. Reload the page.')
    try {
      s = change(old ?? undefined, data, randomUUID())
    } catch (e) {
      return send(400, (e as Error).message)
    }
    if (!db) memory.set(s._id, s)
    else if (!old) await db.insertOne(s)
    else if (
      !(await db.replaceOne({ _id: id, version: old.version }, s)).matchedCount
    )
      return send(409, 'Reload to see recent changes.')
    send(200, s)
  } catch {
    send(500, 'Request failed. Reload to verify the record.')
  }
})
if (import.meta.main)
  server.listen(port, '127.0.0.1', () =>
    console.log('http://127.0.0.1:' + port),
  )
