import parseInlineCode from './parseInlineCode'
import styles from './ResultOverlay.module.css'

function PassToast({ keystrokeCount, challengeId, elapsedTime, isExam, onDismiss }) {
  return (
    <div
      className={styles.toast}
      onAnimationEnd={e => { if (e.target === e.currentTarget) onDismiss() }}
    >
      <span className={styles.toastCheck}>&#x2713;</span>
      <div>
        <div className={styles.toastTitle}>Correct!</div>
        <div className={styles.toastSub}>
          {keystrokeCount} keystrokes
          {isExam && elapsedTime != null && ` · ${elapsedTime}s`}
          {' · '}{challengeId}
        </div>
      </div>
    </div>
  )
}

function FailStrip({ message }) {
  return (
    <div className={styles.failStrip}>
      <span className={styles.failLabel}>not yet</span>
      <span className={styles.failMessage}>{message}</span>
    </div>
  )
}

function AiCoachPanel({ aiState, aiText }) {
  return (
    <div className={styles.aiPanel}>
      <span className={styles.aiHeader}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M6 0.5l1.3 3.2L10.5 5 7.3 6.3 6 9.5 4.7 6.3 1.5 5l3.2-1.3L6 0.5z"
            fill="currentColor"
          />
        </svg>
        AI Coach
      </span>
      <div className={styles.aiBody}>
        {aiState === 'loading' ? (
          <div className={styles.aiShimmer} />
        ) : (
          <span className={styles.aiText}>
            {parseInlineCode(aiText, styles.aiCode)}
          </span>
        )}
      </div>
    </div>
  )
}

export default function ResultOverlay({
  failMessage,
  showPassToast,
  keystrokeCount,
  challengeId,
  aiState,
  aiText,
  onToastDismiss,
  elapsedTime,
  isExam,
}) {
  return (
    <>
      {showPassToast && (
        <PassToast
          keystrokeCount={keystrokeCount}
          challengeId={challengeId}
          elapsedTime={elapsedTime}
          isExam={isExam}
          onDismiss={onToastDismiss}
        />
      )}
      {failMessage && <FailStrip message={failMessage} />}
      {aiState !== 'idle' && (
        <AiCoachPanel aiState={aiState} aiText={aiText} />
      )}
    </>
  )
}
