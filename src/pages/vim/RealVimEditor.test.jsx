import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { createRef } from 'react'

const termInstances = []

vi.mock('@xterm/xterm', () => {
  class Terminal {
    constructor(options) {
      this.options = options
      this.cols = 80
      this.rows = 24
      this.written = []
      this.disposed = false
      this.customKeyHandler = null
      this.keyHandler = null
      this.dataHandler = null
      this.textarea = document.createElement('textarea')
      termInstances.push(this)
    }
    loadAddon() {}
    open(parent) {
      parent.appendChild(this.textarea)
    }
    attachCustomKeyEventHandler(fn) {
      this.customKeyHandler = fn
    }
    onKey(fn) {
      this.keyHandler = fn
      return { dispose() {} }
    }
    onData(fn) {
      this.dataHandler = fn
      return { dispose() {} }
    }
    write(data) {
      this.written.push(data)
    }
    dispose() {
      this.disposed = true
    }
    focus() {
      this.focusCalled = true
    }
  }
  return { Terminal }
})

vi.mock('@xterm/addon-fit', () => ({
  FitAddon: class {
    fit() {}
  },
}))

const sockets = []

class FakeWebSocket {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  constructor(url) {
    this.url = url
    this.readyState = FakeWebSocket.CONNECTING
    this.sent = []
    sockets.push(this)
  }

  send(data) {
    this.sent.push(data)
  }

  close() {
    if (this.readyState === FakeWebSocket.CLOSED) return
    this.readyState = FakeWebSocket.CLOSED
    this.onclose?.()
  }

  // test drivers
  connect() {
    this.readyState = FakeWebSocket.OPEN
    this.onopen?.()
  }

  receive(data) {
    this.onmessage?.({ data })
  }

  textFrames() {
    return this.sent.filter((d) => typeof d === 'string').map((d) => JSON.parse(d))
  }
}

const challenge = {
  id: 'basic-nav-01',
  startBuffer: 'line one\nline two',
  startCursor: { line: 0, ch: 0 },
}

function renderEditor(props = {}) {
  const ref = createRef()
  const utils = render(<RealVimEditorComponent ref={ref} challenge={challenge} {...props} />)
  return { ref, ws: sockets[sockets.length - 1], term: termInstances[termInstances.length - 1], ...utils }
}

function openSession(ws) {
  act(() => {
    ws.connect()
    ws.receive(JSON.stringify({ type: 'ready' }))
  })
}

let RealVimEditorComponent

beforeEach(async () => {
  vi.stubGlobal('WebSocket', FakeWebSocket)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  RealVimEditorComponent = (await import('./RealVimEditor')).default
})

afterEach(() => {
  vi.unstubAllGlobals()
  sockets.length = 0
  termInstances.length = 0
})

describe('RealVimEditor', () => {
  it('connects to the sidecar terminal endpoint', () => {
    const { ws } = renderEditor()
    expect(ws.url).toContain('/vim-sidecar/term')
  })

  it('sends resize and challenge reset after ready', () => {
    const { ws } = renderEditor()
    openSession(ws)
    const frames = ws.textFrames()
    expect(frames.some((f) => f.type === 'resize' && f.cols === 80 && f.rows === 24)).toBe(true)
    const reset = frames.find((f) => f.type === 'request' && f.method === 'reset')
    expect(reset.params).toEqual({ lines: ['line one', 'line two'], cursor: { line: 0, ch: 0 } })
  })

  it('writes binary frames to the terminal and forwards typed input as binary', () => {
    const { ws, term } = renderEditor()
    openSession(ws)
    const bytes = new TextEncoder().encode('screen').buffer
    act(() => ws.receive(bytes))
    expect(term.written).toHaveLength(1)
    term.dataHandler('j')
    const binaryFrames = ws.sent.filter((d) => typeof d !== 'string')
    expect(new TextDecoder().decode(binaryFrames[binaryFrames.length - 1])).toBe('j')
  })

  it('resolves getBuffer from a getState response', async () => {
    const { ref, ws } = renderEditor()
    openSession(ws)
    const bufferPromise = ref.current.getBuffer()
    const request = ws.textFrames().find((f) => f.method === 'getState')
    act(() =>
      ws.receive(
        JSON.stringify({
          type: 'response',
          id: request.id,
          ok: true,
          result: { buffer: 'hello', cursor: { line: 0, ch: 2 }, mode: 'normal' },
        }),
      ),
    )
    await expect(bufferPromise).resolves.toBe('hello')
  })

  it('dedupes concurrent state reads into one request', async () => {
    const { ref, ws } = renderEditor()
    openSession(ws)
    const bufferPromise = ref.current.getBuffer()
    const cursorPromise = ref.current.getCursor()
    const stateRequests = ws.textFrames().filter((f) => f.method === 'getState')
    expect(stateRequests).toHaveLength(1)
    act(() =>
      ws.receive(
        JSON.stringify({
          type: 'response',
          id: stateRequests[0].id,
          ok: true,
          result: { buffer: 'abc', cursor: { line: 1, ch: 3 }, mode: 'insert' },
        }),
      ),
    )
    await expect(bufferPromise).resolves.toBe('abc')
    await expect(cursorPromise).resolves.toEqual({ line: 1, ch: 3 })
  })

  it('rejects pending requests on a failed response', async () => {
    const { ref, ws } = renderEditor()
    openSession(ws)
    const modePromise = ref.current.getMode()
    const request = ws.textFrames().find((f) => f.method === 'getState')
    act(() => ws.receive(JSON.stringify({ type: 'response', id: request.id, ok: false, error: 'boom' })))
    await expect(modePromise).rejects.toThrow('boom')
  })

  it('sends a reset request when the challenge changes', () => {
    const ref = createRef()
    const { rerender } = render(<RealVimEditorComponent ref={ref} challenge={challenge} />)
    const ws = sockets[sockets.length - 1]
    openSession(ws)
    const next = { id: 'basic-nav-02', startBuffer: 'other', startCursor: { line: 0, ch: 1 } }
    rerender(<RealVimEditorComponent ref={ref} challenge={next} />)
    const resets = ws.textFrames().filter((f) => f.method === 'reset')
    expect(resets).toHaveLength(2)
    expect(resets[1].params).toEqual({ lines: ['other'], cursor: { line: 0, ch: 1 } })
  })

  it('lets Cmd/Ctrl+Enter escape the terminal but keeps Ctrl+R and ? inside', () => {
    const { ws, term } = renderEditor()
    openSession(ws)
    expect(term.customKeyHandler({ type: 'keydown', key: 'Enter', metaKey: true })).toBe(false)
    expect(term.customKeyHandler({ type: 'keydown', key: 'Enter', ctrlKey: true })).toBe(false)
    expect(term.customKeyHandler({ type: 'keydown', key: 'r', ctrlKey: true })).toBe(true)
    expect(term.customKeyHandler({ type: 'keydown', key: '?' })).toBe(true)
    expect(term.customKeyHandler({ type: 'keydown', key: 'Enter' })).toBe(true)
  })

  it('counts printable and special keys through onKeystroke', () => {
    const onKeystroke = vi.fn()
    const { ws, term } = renderEditor({ onKeystroke })
    openSession(ws)
    term.keyHandler({ domEvent: { key: 'j' } })
    term.keyHandler({ domEvent: { key: 'Escape' } })
    term.keyHandler({ domEvent: { key: 'ArrowDown' } })
    expect(onKeystroke).toHaveBeenCalledTimes(2)
  })

  it('closes the socket and disposes the terminal on unmount', () => {
    const { ws, term, unmount } = renderEditor()
    openSession(ws)
    unmount()
    expect(ws.readyState).toBe(FakeWebSocket.CLOSED)
    expect(term.disposed).toBe(true)
  })

  it('shows the connecting overlay before the session is ready', () => {
    const { getByText } = renderEditor()
    expect(getByText(/connecting to nvim/)).toBeInTheDocument()
  })

  it('shows the session-ended overlay when nvim exits', () => {
    const { ws, getByText } = renderEditor()
    openSession(ws)
    act(() => ws.receive(JSON.stringify({ type: 'exit', code: 0 })))
    expect(getByText(/session ended/)).toBeInTheDocument()
  })
})
