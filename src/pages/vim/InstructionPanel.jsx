import parseInlineCode from './parseInlineCode'
import styles from './InstructionPanel.module.css'

const BADGE_CLASS = {
  basic: styles.badgeBasic,
  intermediate: styles.badgeIntermediate,
  advanced: styles.badgeAdvanced,
  exam: styles.badgeExam,
}

const DIFFICULTY_LABEL = {
  basic: 'BASIC',
  intermediate: 'INTERMEDIATE',
  advanced: 'ADVANCED',
  exam: 'EXAM',
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function InstructionPanel({
  challenge,
  orderLabel,
  showHint,
  timeRemaining,
}) {
  if (!challenge) return null

  const { difficulty, id, title, brief, instruction, keys, hint, allowedTime } =
    challenge
  const isExam = difficulty === 'exam'

  return (
    <section className={styles.panel}>
      <div className={styles.metaRow}>
        <span className={`${styles.badge} ${BADGE_CLASS[difficulty] || ''}`}>
          {DIFFICULTY_LABEL[difficulty] || difficulty}
        </span>
        <span className={styles.challengeId}>{id}</span>
        {isExam && timeRemaining != null ? (
          <div className={styles.examTimer}>
            <span className={styles.pulseDot} />
            {formatTime(timeRemaining)}
          </div>
        ) : (
          <span className={styles.positionLabel}>{orderLabel}</span>
        )}
      </div>

      <h1 className={styles.title}>{title}</h1>

      <p className={styles.brief}>
        {parseInlineCode(brief, styles.inlineCode)}
      </p>

      <div className={styles.instruction}>
        {parseInlineCode(instruction, styles.inlineCode)}
      </div>

      {keys && keys.length > 0 && (
        <div className={styles.keysRow}>
          <span className={styles.keysLabel}>keys</span>
          {keys.map((k) => (
            <kbd key={k} className={styles.key}>
              {k}
            </kbd>
          ))}
        </div>
      )}

      {showHint && hint && (
        <div className={styles.hintBox}>
          <span className={styles.hintLabel}>hint</span>
          <span className={styles.hintText}>{hint}</span>
        </div>
      )}

      {isExam && allowedTime && timeRemaining != null && (
        <div className={styles.timerBar}>
          <div
            className={styles.timerBarFill}
            style={{ width: `${(timeRemaining / allowedTime) * 100}%` }}
          />
        </div>
      )}
    </section>
  )
}
