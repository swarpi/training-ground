import { useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import styles from './RealVimEditor.module.css'

const REQUEST_TIMEOUT_MS = 5000
const COUNTED_SPECIAL_KEYS = ['Escape', 'Backspace', 'Enter']

function readTheme() {
  const rootStyle = getComputedStyle(document.documentElement)
  const token = (name, fallback) => rootStyle.getPropertyValue(name).trim() || fallback
  return {
    background: token('--ed-bg', '#1a1814'),
    foreground: token('--ed-text', '#e8e1d5'),
    cursor: token('--accent-on-dark', '#d2693f'),
    cursorAccent: token('--ed-bg', '#1a1814'),
    selectionBackground: 'rgba(210, 105, 63, 0.35)',
  }
}

/**
 * Real Neovim editor: an xterm.js terminal bridged over WebSocket to the local
 * sidecar (server/), which runs one nvim per connection in a PTY. Implements
 * the same imperative-handle contract as VimEditor, except getBuffer/getCursor/
 * getMode are async (they round-trip to nvim over RPC). No React StatusBar —
 * nvim renders its own statusline, and showcmd covers pending keys.
 */
const RealVimEditor = forwardRef(function RealVimEditor(
  { challenge, hideHint, onActivity, onKeystroke },
  ref,
) {
  const containerRef = useRef(null)
  const termRef = useRef(null)
  const fitRef = useRef(null)
  const wsRef = useRef(null)
  const pendingRef = useRef(new Map())
  const nextIdRef = useRef(1)
  const getStateInFlightRef = useRef(null)
  const challengeRef = useRef(challenge)
  challengeRef.current = challenge
  const challengeIdRef = useRef(challenge?.id)
  const onActivityRef = useRef(onActivity)
  onActivityRef.current = onActivity
  const onKeystrokeRef = useRef(onKeystroke)
  onKeystrokeRef.current = onKeystroke

  const [sessionState, setSessionState] = useState('connecting') // connecting | ready | ended
  const [focused, setFocused] = useState(false)

  function sendRequest(method, params) {
    return new Promise((resolve, reject) => {
      const ws = wsRef.current
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        reject(new Error('nvim session not connected'))
        return
      }
      const id = nextIdRef.current++
      const timer = setTimeout(() => {
        pendingRef.current.delete(id)
        reject(new Error(`nvim request timed out: ${method}`))
      }, REQUEST_TIMEOUT_MS)
      pendingRef.current.set(id, { resolve, reject, timer })
      ws.send(JSON.stringify({ type: 'request', id, method, params }))
    })
  }

  function rejectAllPending(reason) {
    for (const { reject, timer } of pendingRef.current.values()) {
      clearTimeout(timer)
      reject(new Error(reason))
    }
    pendingRef.current.clear()
  }

  function sendResize() {
    const ws = wsRef.current
    const term = termRef.current
    if (ws?.readyState === WebSocket.OPEN && term) {
      ws.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }))
    }
  }

  function requestReset(ch) {
    return sendRequest('reset', {
      lines: ch.startBuffer.split('\n'),
      cursor: ch.startCursor,
    })
  }

  useEffect(() => {
    let disposed = false

    const term = new Terminal({
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: 14,
      cursorBlink: true,
      scrollback: 0,
      theme: readTheme(),
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.open(containerRef.current)
    fit.fit()
    termRef.current = term
    fitRef.current = fit

    // Cmd/Ctrl+Enter must escape the terminal so the document-level shortcut
    // listener can trigger Check. Everything else (including Ctrl+R and ?)
    // belongs to nvim — matching how those shortcuts are suppressed when the
    // CodeMirror editor has focus.
    term.attachCustomKeyEventHandler((ev) => {
      if (ev.type === 'keydown' && ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) return false
      return true
    })

    // xterm stops key events from propagating to document, so the playground's
    // global keystroke counter never sees them — count here instead.
    term.onKey(({ domEvent }) => {
      if (domEvent.key.length === 1 || COUNTED_SPECIAL_KEYS.includes(domEvent.key)) {
        onKeystrokeRef.current?.()
      }
    })

    const encoder = new TextEncoder()
    term.onData((data) => {
      onActivityRef.current?.()
      const ws = wsRef.current
      if (ws?.readyState === WebSocket.OPEN) ws.send(encoder.encode(data))
    })

    const handleFocus = () => setFocused(true)
    const handleBlur = () => setFocused(false)
    term.textarea?.addEventListener('focus', handleFocus)
    term.textarea?.addEventListener('blur', handleBlur)

    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const ws = new WebSocket(`${protocol}://${window.location.host}/vim-sidecar/term`)
    ws.binaryType = 'arraybuffer'
    wsRef.current = ws

    ws.onopen = () => {
      // StrictMode can unmount before the socket finishes connecting
      if (disposed) ws.close()
    }
    ws.onerror = () => {
      /* onclose follows and handles state */
    }
    ws.onclose = () => {
      rejectAllPending('nvim session closed')
      if (!disposed) setSessionState('ended')
    }
    ws.onmessage = (event) => {
      if (typeof event.data !== 'string') {
        // binary frame = raw PTY bytes (binaryType is 'arraybuffer'; checked by
        // typeof because instanceof ArrayBuffer fails across realms under jsdom)
        term.write(new Uint8Array(event.data))
        return
      }
      if (disposed) return
      let message
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }
      if (message.type === 'ready') {
        setSessionState('ready')
        sendResize()
        const current = challengeRef.current
        if (current) requestReset(current).catch(() => {})
      } else if (message.type === 'response') {
        const pending = pendingRef.current.get(message.id)
        if (pending) {
          pendingRef.current.delete(message.id)
          clearTimeout(pending.timer)
          if (message.ok) pending.resolve(message.result)
          else pending.reject(new Error(message.error))
        }
      } else if (message.type === 'exit') {
        setSessionState('ended')
      }
    }

    let resizeObserver
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        fit.fit()
        sendResize()
      })
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      disposed = true
      resizeObserver?.disconnect()
      rejectAllPending('editor unmounted')
      try {
        ws.close()
      } catch {
        /* already closed */
      }
      term.dispose()
      wsRef.current = null
      termRef.current = null
      fitRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (challengeIdRef.current === challenge?.id) return
    challengeIdRef.current = challenge?.id
    if (challenge) requestReset(challenge).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge])

  useImperativeHandle(ref, () => {
    // One in-flight getState serves concurrent getBuffer/getCursor/getMode
    // calls: a single round trip, one consistent snapshot.
    const getStateShared = () => {
      if (!getStateInFlightRef.current) {
        getStateInFlightRef.current = sendRequest('getState').finally(() => {
          getStateInFlightRef.current = null
        })
      }
      return getStateInFlightRef.current
    }
    return {
      async getBuffer() {
        return (await getStateShared()).buffer
      },
      async getCursor() {
        return (await getStateShared()).cursor
      },
      async getMode() {
        return (await getStateShared()).mode
      },
      resetToChallenge(ch) {
        if (ch) requestReset(ch).catch(() => {})
      },
      focus() {
        termRef.current?.focus()
      },
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={styles.editorWrapper}>
      <div ref={containerRef} className={styles.terminalContainer} />
      {sessionState === 'ready' && !focused && !hideHint && (
        <div className={styles.focusHint}>click the terminal, then use vim keys &rarr;</div>
      )}
      {sessionState === 'connecting' && (
        <div className={styles.sessionOverlay}>connecting to nvim&hellip;</div>
      )}
      {sessionState === 'ended' && (
        <div className={styles.sessionOverlay}>nvim session ended &mdash; reload to reconnect</div>
      )}
    </div>
  )
})

export default RealVimEditor
