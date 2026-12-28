import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
createServer(async (req, res) => {
  const file =
    req.url === '/app.js'
      ? 'dist/app.js'
      : req.url === '/app.css'
        ? 'dist/app.css'
        : req.url === '/'
          ? 'src/index.html'
          : null
  if (!file) {
    res.writeHead(404)
    return res.end()
  }
  try {
    const body = await readFile(new URL(file, import.meta.url))
    res.setHeader(
      'Content-Type',
      file.endsWith('js')
        ? 'text/javascript'
        : file.endsWith('css')
          ? 'text/css'
          : 'text/html',
    )
    res.end(body)
  } catch {
    res.writeHead(500)
    res.end('Build the frontend first.')
  }
}).listen(5173, '127.0.0.1', () => console.log('http://127.0.0.1:5173'))
