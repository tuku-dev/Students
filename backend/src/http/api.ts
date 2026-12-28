import { createServer } from 'node:http'

import { randomUUID } from 'node:crypto'
import { change } from '../students/change.ts'
import type { StudentStore } from '../storage/StudentStore.ts'
import type { Student } from '../../../shared/model.ts'
export function createApi(store: StudentStore, port: number) {
  return createServer(async (req, res) => {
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
        if (
          !['http://localhost:5173', 'http://127.0.0.1:5173'].includes(origin)
        )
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
          demo: store.demo,
          students: await store.list(),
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
      const old = id ? await store.find(id) : undefined
      if (id && (!old || old.version !== data.version))
        return send(409, 'Record changed. Reload the page.')
      try {
        s = change(old ?? undefined, data, randomUUID())
      } catch (e) {
        return send(400, (e as Error).message)
      }
      if (!(await store.save(s, old?.version)))
        return send(409, 'Reload to see recent changes.')
      send(200, s)
    } catch {
      send(500, 'Request failed. Reload to verify the record.')
    }
  })
}
