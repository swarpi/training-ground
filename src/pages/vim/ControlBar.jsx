import styles from './ControlBar.module.css'

export default function ControlBar({
  onCheck,
  onReset,
  onToggleHint,
  showHint,
  showNext,
  onNext,
  keystrokeCount,
}) {
  return (
    <section className={styles.bar}>
      <button className={styles.btnPrimary} onClick={onCheck}>
        Check <span className={styles.shortcut}>⌘↵</span>
      </button>
      <button className={styles.btnGhost} onClick={onReset}>
        Reset <span className={styles.shortcutGhost}>⌃R</span>
      </button>
      <button className={styles.btnGhost} onClick={onToggleHint}>
        {showHint ? 'Hide Hint' : 'Show Hint'}{' '}
        <span className={styles.shortcutGhost}>?</span>
      </button>
      {keystrokeCount > 0 && (
        <span className={styles.keystrokeCount}>{keystrokeCount} keys</span>
      )}
      <span className={styles.spacer} />
      {showNext && (
        <button className={styles.btnNext} onClick={onNext}>
          Next challenge →
        </button>
      )}
    </section>
  )
}
