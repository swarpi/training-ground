// @vitest-environment node
import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, afterEach } from 'vitest'

const SERVER_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.js')

function nvimOnPath() {
  return spawnSync('nvim', ['--version'], { stdio: 'ignore' }).status === 0
}

let proc

async function startServer(port, envOverrides = {}) {
  proc = spawn(process.execPath, [SERVER_PATH], {
    env: { ...process.env, VIM_SIDECAR_PORT: String(port), ...envOverrides },
    stdio: 'ignore',
  })
  const deadline = Date.now() + 5000
  while (Date.now() < deadline) {
    try {
      return await fetch(`http://127.0.0.1:${port}/vim-sidecar/healthz`)
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }
  throw new Error('sidecar did not start listening within 5s')
}

afterEach(() => {
  proc?.kill('SIGKILL')
  proc = null
})

describe('sidecar health endpoint', () => {
  it.skipIf(!nvimOnPath())('returns 200 with the nvim version when nvim is installed', async () => {
    const res = await startServer(3491)
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.ok).toBe(true)
    expect(body.nvim).toMatch(/^NVIM v/)
  })

  it('returns 503 with an install hint (and does not crash) when nvim is missing', async () => {
    // An empty PATH makes execFile('nvim') fail, simulating a machine without nvim
    const res = await startServer(3492, { PATH: os.tmpdir() })
    expect(res.status).toBe(503)
    const body = await res.json()
    expect(body.ok).toBe(false)
    expect(body.error).toContain('brew install neovim')
    // still serving after the failed probe — a second request works
    const again = await fetch('http://127.0.0.1:3492/vim-sidecar/healthz')
    expect(again.status).toBe(503)
  })

  it('returns 404 for unknown paths', async () => {
    const res = await startServer(3493)
    const missing = await fetch('http://127.0.0.1:3493/nope')
    expect(missing.status).toBe(404)
    expect(res.status).toBeLessThan(600)
  })
})
