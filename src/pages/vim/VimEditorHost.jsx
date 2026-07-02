import { forwardRef, useEffect, useState } from 'react'
import VimEditor from './VimEditor'
import RealVimEditor from './RealVimEditor'
import styles from './VimEditorHost.module.css'

/**
 * Probe the local nvim sidecar once on mount. 'up' only when the sidecar is
 * reachable AND reports nvim installed (healthz 200).
 */
function useSidecarHealth() {
  const [health, setHealth] = useState('checking')
  useEffect(() => {
    let cancelled = false
    fetch('/vim-sidecar/healthz', { signal: AbortSignal.timeout(1000) })
      .then((res) => {
        if (!cancelled) setHealth(res.ok ? 'up' : 'down')
      })
      .catch(() => {
        if (!cancelled) setHealth('down')
      })
    return () => {
      cancelled = true
    }
  }, [])
  return health
}

/**
 * Runtime editor selection (ADR-0003): real Neovim through the sidecar when
 * it is available, the CodeMirror vim emulation otherwise — so static builds
 * and machines without nvim keep working unchanged.
 */
const VimEditorHost = forwardRef(function VimEditorHost(props, ref) {
  const health = useSidecarHealth()
  if (health === 'checking') return <div className={styles.placeholder} />
  if (health === 'up') return <RealVimEditor ref={ref} {...props} />
  return <VimEditor ref={ref} {...props} />
})

export default VimEditorHost
