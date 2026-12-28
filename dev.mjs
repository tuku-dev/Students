import { execFileSync } from 'node:child_process'
import { once } from 'node:events'

// The frontend targets this fixed local API port.
const port = 3000
const { createApp } = await import('./backend/src/app.ts')
const server = await createApp(port, process.argv.includes('--demo'))
server.listen(port, '127.0.0.1')
await once(server, 'listening')
console.log('API ready at http://127.0.0.1:3000/api')

execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'build'], {
  stdio: 'inherit',
})
await import('./frontend/serve.mjs')
