// @vitest-environment node
import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { attach } from 'neovim'
import { getState, resetToChallenge } from './rpc.js'

const INIT_LUA_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nvim', 'init.lua')

function nvimOnPath() {
  return spawnSync('nvim', ['--version'], { stdio: 'ignore' }).status === 0
}

// The RPC mapping is the entire risk of the adapter — these tests run against
// a real embedded nvim (no PTY needed) and are skipped where nvim is absent.
describe.skipIf(!nvimOnPath())('rpc adapter against embedded nvim', () => {
  let proc
  let nvim

  // feedkeys with 'x' processes keys before returning. Entering insert mode this
  // way ('x!') deadlocks the RPC loop, so tests that change mode queue the key
  // with nvim_input (as real terminal typing does) and poll for the mode.
  async function type(keys) {
    const termcodes = await nvim.request('nvim_replace_termcodes', [keys, true, false, true])
    await nvim.request('nvim_feedkeys', [termcodes, 'nx', false])
  }

  async function typeAndWaitForMode(keys, mode) {
    await nvim.input(keys)
    for (let i = 0; i < 100; i++) {
      if ((await getState(nvim)).mode === mode) return
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    throw new Error(`mode never became ${mode}`)
  }

  beforeAll(async () => {
    // --headless: an embedded nvim otherwise defers input processing until a UI attaches
    proc = spawn('nvim', ['--embed', '--headless', '-u', INIT_LUA_PATH, '--noplugin', '-i', 'NONE', '-n'], {
      stdio: ['pipe', 'pipe', 'inherit'],
    })
    nvim = attach({ proc })
    await nvim.request('nvim_get_mode', [])
  }, 15000)

  afterAll(() => {
    proc?.kill('SIGKILL')
  })

  it('reset then getState returns the exact challenge shape', async () => {
    await resetToChallenge(nvim, {
      lines: ['line one', 'line two', 'line three'],
      cursor: { line: 1, ch: 5 },
    })
    const state = await getState(nvim)
    expect(state).toEqual({
      buffer: 'line one\nline two\nline three',
      cursor: { line: 1, ch: 5 },
      mode: 'normal',
    })
  })

  it('detects insert mode and reset from insert returns to normal', async () => {
    await resetToChallenge(nvim, { lines: ['abc'], cursor: { line: 0, ch: 0 } })
    await typeAndWaitForMode('i', 'insert')
    await resetToChallenge(nvim, { lines: ['abc'], cursor: { line: 0, ch: 0 } })
    expect((await getState(nvim)).mode).toBe('normal')
  })

  it('detects visual mode and reset returns to normal', async () => {
    await resetToChallenge(nvim, { lines: ['abc def'], cursor: { line: 0, ch: 0 } })
    await typeAndWaitForMode('v', 'visual')
    await resetToChallenge(nvim, { lines: ['abc def'], cursor: { line: 0, ch: 0 } })
    expect((await getState(nvim)).mode).toBe('normal')
  })

  it('converts multibyte cursor columns to character offsets', async () => {
    await resetToChallenge(nvim, { lines: ['héllo wörld'], cursor: { line: 0, ch: 7 } })
    const state = await getState(nvim)
    expect(state.cursor).toEqual({ line: 0, ch: 7 }) // on the ö, not its byte offset (8)
    await type('$')
    expect((await getState(nvim)).cursor.ch).toBe(10) // on the final d
  })

  it('edits through keystrokes are visible in getState', async () => {
    await resetToChallenge(nvim, { lines: ['alpha', 'beta', 'gamma'], cursor: { line: 0, ch: 0 } })
    await type('jdd')
    const state = await getState(nvim)
    expect(state.buffer).toBe('alpha\ngamma')
    expect(state.cursor.line).toBe(1)
  })

  it('clears undo history on reset so u cannot resurrect the previous attempt', async () => {
    await resetToChallenge(nvim, { lines: ['first', 'second'], cursor: { line: 0, ch: 0 } })
    await type('dd')
    expect((await getState(nvim)).buffer).toBe('second')
    await resetToChallenge(nvim, { lines: ['first', 'second'], cursor: { line: 0, ch: 0 } })
    await type('u')
    expect((await getState(nvim)).buffer).toBe('first\nsecond')
  })

  it('clamps an out-of-range reset cursor instead of failing', async () => {
    await resetToChallenge(nvim, { lines: ['ab'], cursor: { line: 9, ch: 99 } })
    const state = await getState(nvim)
    expect(state.cursor.line).toBe(0)
  })
})
