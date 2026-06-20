import {
  useRef,
  useState,
  useEffect,
  useMemo,
  useImperativeHandle,
  forwardRef,
} from 'react'
import { EditorView, ViewPlugin, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view'
import { vim, getCM, Vim } from '@replit/codemirror-vim'
import StatusBar from './StatusBar'
import styles from './VimEditor.module.css'

const customTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: 'var(--ed-bg)',
      color: 'var(--ed-text)',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '14px',
      height: '100%',
    },
    '.cm-content': {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '14px',
      lineHeight: '23px',
      padding: '16px 0',
      caretColor: 'var(--accent-on-dark)',
    },
    '.cm-scroller': {
      fontFamily: "'JetBrains Mono', monospace",
      overflow: 'auto',
    },
    '.cm-gutters': {
      backgroundColor: 'var(--ed-bg)',
      color: 'var(--ed-gutter)',
      border: 'none',
      minWidth: '54px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      textAlign: 'right',
      paddingRight: '16px',
      minWidth: '54px',
      color: 'var(--ed-gutter)',
    },
    '.cm-lineNumbers .cm-activeLineGutter': {
      backgroundColor: 'transparent',
      color: 'var(--ed-gutter-on)',
    },
    '.cm-activeLine': {
      backgroundColor: 'var(--ed-row-active)',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
      backgroundColor: 'rgba(210, 105, 63, 0.2)',
    },
    '.cm-fat-cursor': {
      background: 'var(--accent-on-dark) !important',
      border: 'none !important',
      color: 'var(--ed-bg) !important',
    },
    '&.cm-focused .cm-fat-cursor': {
      animation: 'vimblink 1.05s steps(1) infinite',
    },
    '&:not(.cm-focused) .cm-fat-cursor': {
      background: 'var(--accent-on-dark) !important',
      opacity: '0.55',
      outline: 'none !important',
      color: 'var(--ed-bg) !important',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--accent-on-dark)',
      borderLeftWidth: '2px',
    },
    '.cm-vim-panel': {
      backgroundColor: 'var(--ed-statusbar)',
      color: 'var(--ed-text)',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '11.5px',
    },
    '.cm-vim-panel input': {
      color: 'var(--ed-text)',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '11.5px',
    },
  },
  { dark: true }
)

function readVimStatus(view) {
  const cm = getCM(view)
  if (!cm) return null
  const vimState = cm.state.vim
  let mode = 'normal'
  if (vimState?.insertMode) mode = 'insert'
  else if (vimState?.visualMode) mode = 'visual'

  const cursor = cm.getCursor()
  const pendingKeys = vimState?.status || ''
  const totalLines = cm.lineCount()

  return { mode, line: cursor.line, ch: cursor.ch, pendingKeys, totalLines }
}

function createCursorWatcher(onUpdate) {
  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.view = view
        this.last = null
      }

      update() {
        const data = readVimStatus(this.view)
        if (!data) return

        const key = `${data.mode}:${data.line}:${data.ch}:${data.pendingKeys}:${data.totalLines}`
        if (key !== this.last) {
          this.last = key
          onUpdate(data)
        }
      }
    }
  )
}

function resetEditor(view, challenge) {
  if (!challenge) return
  const cm = getCM(view)

  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: challenge.startBuffer },
  })

  if (cm) {
    if (cm.state.vim?.insertMode) Vim.exitInsertMode(cm)
    if (cm.state.vim?.visualMode) Vim.exitVisualMode(cm)
    cm.setCursor(challenge.startCursor.line, challenge.startCursor.ch)
    if (cm.state.vim) {
      cm.state.vim.status = ''
      if (cm.state.vim.inputState) {
        cm.state.vim.inputState.keyBuffer = []
      }
    }
  }
}

const VimEditor = forwardRef(function VimEditor({ challenge, hideHint, onActivity }, ref) {
  const containerRef = useRef(null)
  const viewRef = useRef(null)
  const onActivityRef = useRef(onActivity)
  onActivityRef.current = onActivity
  const [focused, setFocused] = useState(false)
  const [statusData, setStatusData] = useState({
    mode: 'normal',
    line: 0,
    ch: 0,
    pendingKeys: '',
    totalLines: 1,
  })
  const challengeIdRef = useRef(challenge?.id)

  useEffect(() => {
    const view = new EditorView({
      doc: challenge?.startBuffer || '',
      extensions: [
        vim(),
        customTheme,
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        createCursorWatcher(setStatusData),
        EditorView.updateListener.of((update) => {
          if (update.focusChanged) {
            setFocused(update.view.hasFocus)
          }
          if (update.docChanged) {
            onActivityRef.current?.()
          }
        }),
      ],
      parent: containerRef.current,
    })

    viewRef.current = view

    if (challenge?.startCursor) {
      const cm = getCM(view)
      if (cm) {
        cm.setCursor(challenge.startCursor.line, challenge.startCursor.ch)
      }
    }

    return () => {
      view.destroy()
      viewRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (challengeIdRef.current === challenge?.id) return
    challengeIdRef.current = challenge?.id
    if (viewRef.current && challenge) {
      resetEditor(viewRef.current, challenge)
    }
  }, [challenge])

  useImperativeHandle(
    ref,
    () => ({
      getBuffer() {
        return viewRef.current?.state.doc.toString() || ''
      },
      getCursor() {
        const s = viewRef.current ? readVimStatus(viewRef.current) : null
        return s ? { line: s.line, ch: s.ch } : { line: 0, ch: 0 }
      },
      getMode() {
        const s = viewRef.current ? readVimStatus(viewRef.current) : null
        return s ? s.mode : 'normal'
      },
      resetToChallenge(ch) {
        if (viewRef.current) resetEditor(viewRef.current, ch)
      },
      focus() {
        viewRef.current?.focus()
      },
    }),
    []
  )

  const { line: statusLine, totalLines } = statusData
  const filePosition = useMemo(() => {
    if (totalLines <= 1) return 'All'
    if (statusLine === 0) return 'Top'
    if (statusLine === totalLines - 1) return 'Bot'
    return `${Math.round(((statusLine + 1) / totalLines) * 100)}%`
  }, [statusLine, totalLines])

  return (
    <div className={styles.editorWrapper}>
      <div ref={containerRef} className={styles.editorContainer} />
      {!focused && !hideHint && (
        <div className={styles.focusHint}>
          click the editor, then use vim keys &rarr;
        </div>
      )}
      <StatusBar
        mode={statusData.mode}
        challengeId={challenge?.id || ''}
        cursorLine={statusData.line + 1}
        cursorCol={statusData.ch + 1}
        pendingKeys={statusData.pendingKeys}
        filePosition={filePosition}
      />
    </div>
  )
})

export default VimEditor
