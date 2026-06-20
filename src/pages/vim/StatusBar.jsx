import styles from './StatusBar.module.css'

export default function StatusBar({
  mode,
  challengeId,
  cursorLine,
  cursorCol,
  pendingKeys,
  filePosition,
}) {
  const isInsert = mode === 'insert'
  const modeLabel = `-- ${mode.toUpperCase()} --`

  return (
    <div className={styles.bar}>
      <span className={isInsert ? styles.modeInsert : styles.modeNormal}>
        {modeLabel}
      </span>
      <span className={styles.filename}>{challengeId}.txt</span>
      <span className={styles.pending}>{pendingKeys}</span>
      <span className={styles.encoding}>utf-8</span>
      <span className={styles.position}>
        Ln {cursorLine}, Col {cursorCol}
      </span>
      <span className={styles.filePos}>{filePosition}</span>
    </div>
  )
}
