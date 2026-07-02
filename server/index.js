import { execFile } from 'node:child_process'
import http from 'node:http'
import { WebSocketServer } from 'ws'
import { createSession } from './session.js'

const PORT = Number(process.env.VIM_SIDECAR_PORT) || 3457
const HOST = '127.0.0.1'

// Resolve the nvim version once at startup. A missing nvim degrades the
// health endpoint to 503 (the frontend falls back to the emulated editor);
// it must never crash the sidecar.
const nvimVersion = new Promise((resolve) => {
  execFile('nvim', ['--version'], (err, stdout) => {
    if (err) {
      console.error('[vim-sidecar] nvim not found — run: brew install neovim')
      resolve(null)
    } else {
      const version = stdout.split('\n')[0].trim()
      console.log(`[vim-sidecar] using ${version}`)
      resolve(version)
    }
  })
})

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/vim-sidecar/healthz') {
    const version = await nvimVersion
    if (version) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true, nvim: version }))
    } else {
      res.writeHead(503, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: false, error: 'nvim not installed — run: brew install neovim' }))
    }
    return
  }
  res.writeHead(404, { 'content-type': 'application/json' })
  res.end(JSON.stringify({ error: 'not found' }))
})

const wss = new WebSocketServer({ server, path: '/vim-sidecar/term' })

wss.on('connection', async (ws) => {
  const version = await nvimVersion
  if (!version) {
    ws.close(1011, 'nvim not installed')
    return
  }
  createSession(ws)
})

server.listen(PORT, HOST, () => {
  console.log(`[vim-sidecar] listening on http://${HOST}:${PORT}`)
})
