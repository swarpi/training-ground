import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pty from 'node-pty'
import { attach } from 'neovim'
import { getState, resetToChallenge } from './rpc.js'

const INIT_LUA_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nvim', 'init.lua')
const SOCKET_POLL_INTERVAL_MS = 50
const SOCKET_POLL_TIMEOUT_MS = 5000
const KILL_GRACE_MS = 2000

async function waitForSocket(sockPath, isDisposed) {
  const deadline = Date.now() + SOCKET_POLL_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (isDisposed()) return false
    if (fs.existsSync(sockPath)) return true
    await new Promise((resolve) => setTimeout(resolve, SOCKET_POLL_INTERVAL_MS))
  }
  throw new Error(`nvim RPC socket did not appear within ${SOCKET_POLL_TIMEOUT_MS}ms`)
}

/**
 * One nvim per WebSocket connection. Binary frames carry raw PTY bytes in
 * both directions; text frames carry the JSON control protocol (ready,
 * resize, request/response, exit). The session dies with the connection.
 */
export function createSession(ws) {
  // Unix socket paths are capped at ~104 bytes on macOS; os.tmpdir() there is a
  // long /var/folders/... path, so keep the socket in /tmp with a short name.
  const sock = path.join('/tmp', `nvimpg-${crypto.randomBytes(6).toString('hex')}.sock`)
  let ptyProc = null
  let nvim = null
  let disposed = false

  function sendJson(message) {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(message))
  }

  // Safe to call at any point in the session's life, including while the
  // socket poll is still pending (StrictMode close-before-ready) or after
  // nvim already exited.
  function dispose() {
    if (disposed) return
    disposed = true
    try {
      nvim?.transport?.detach?.()
    } catch {
      /* connection already gone */
    }
    if (ptyProc) {
      const proc = ptyProc
      try {
        proc.kill()
      } catch {
        /* already exited */
      }
      setTimeout(() => {
        try {
          proc.kill('SIGKILL')
        } catch {
          /* already exited */
        }
      }, KILL_GRACE_MS).unref()
    }
    fs.rm(sock, { force: true }, () => {})
  }

  async function handleRequest({ id, method, params }) {
    try {
      if (!nvim) throw new Error('nvim session not ready')
      let result
      if (method === 'getState') result = await getState(nvim)
      else if (method === 'reset') result = await resetToChallenge(nvim, params)
      else throw new Error(`unknown method: ${method}`)
      sendJson({ type: 'response', id, ok: true, result })
    } catch (err) {
      sendJson({ type: 'response', id, ok: false, error: String(err?.message ?? err) })
    }
  }

  function handleControl(raw) {
    let message
    try {
      message = JSON.parse(raw)
    } catch {
      return
    }
    if (message.type === 'resize') {
      const cols = Number(message.cols)
      const rows = Number(message.rows)
      if (Number.isInteger(cols) && Number.isInteger(rows) && cols > 0 && rows > 0) {
        try {
          ptyProc?.resize(cols, rows)
        } catch {
          /* pty already gone */
        }
      }
    } else if (message.type === 'request') {
      handleRequest(message)
    }
  }

  try {
    ptyProc = pty.spawn(
      'nvim',
      ['-u', INIT_LUA_PATH, '--noplugin', '-i', 'NONE', '-n', '--listen', sock],
      {
        name: 'xterm-256color',
        cols: 80,
        rows: 24,
        cwd: os.tmpdir(),
        env: { ...process.env, TERM: 'xterm-256color' },
      },
    )
  } catch (err) {
    console.error('[vim-sidecar] failed to spawn nvim:', err.message)
    ws.close(1011, 'failed to spawn nvim')
    return
  }

  ptyProc.onData((data) => {
    if (ws.readyState === ws.OPEN) ws.send(Buffer.from(data, 'utf8'))
  })

  ptyProc.onExit(({ exitCode }) => {
    sendJson({ type: 'exit', code: exitCode })
    dispose()
    if (ws.readyState === ws.OPEN) ws.close(1000, 'nvim exited')
  })

  ws.on('message', (data, isBinary) => {
    if (disposed) return
    if (isBinary) ptyProc.write(data.toString('utf8'))
    else handleControl(data.toString('utf8'))
  })

  ws.on('close', dispose)
  ws.on('error', dispose)

  ;(async () => {
    try {
      const socketAppeared = await waitForSocket(sock, () => disposed)
      if (!socketAppeared || disposed) return
      nvim = attach({ socket: sock })
      if (disposed) {
        try {
          nvim.transport?.detach?.()
        } catch {
          /* ignore */
        }
        return
      }
      sendJson({ type: 'ready' })
    } catch (err) {
      console.error('[vim-sidecar] session setup failed:', err.message)
      dispose()
      if (ws.readyState === ws.OPEN) ws.close(1011, 'nvim session setup failed')
    }
  })()
}
