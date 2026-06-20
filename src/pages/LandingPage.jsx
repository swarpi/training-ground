import { Link } from 'react-router-dom'
import useProgress from './vim/useProgress'
import styles from './LandingPage.module.css'

const TOTAL_CHALLENGES = 26

export default function LandingPage() {
  const { completedChallenges } = useProgress()
  const completed = completedChallenges.length

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <div className={styles.headerRow}>
            <div className={styles.wordmark}>:</div>
            <div className={styles.title}>Training Ground</div>
          </div>
          <div className={styles.tagline}>
            Sharpen your engineering skills, one rep at a time.
          </div>
        </div>

        <div className={styles.grid}>
          <Link to="/vim" className={styles.cardVim}>
            <div className={styles.iconTileVim}>&gt;_</div>
            <div className={styles.cardTitle}>Vim Playground</div>
            <div className={styles.cardDesc}>
              Master Vim motions and commands through interactive challenges.
            </div>
            <div className={styles.progress}>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${(completed / TOTAL_CHALLENGES) * 100}%` }}
                />
              </div>
              <span className={styles.progressLabel}>
                {completed}/{TOTAL_CHALLENGES}
              </span>
            </div>
          </Link>

          <div className={styles.cardLocked}>
            <div className={styles.iconTileLocked}>{'{ }'}</div>
            <div className={styles.cardTitleLocked}>LeetCode Hub</div>
            <div className={styles.cardDesc}>
              Solve algorithmic problems with guided explanations.
            </div>
            <span className={styles.comingSoon}>Coming soon</span>
          </div>

          <div className={styles.cardLocked}>
            <div className={styles.iconTileSquares}>
              <span className={styles.square} />
              <span className={styles.square} />
              <span className={styles.square} />
            </div>
            <div className={styles.cardTitleLocked}>System Design</div>
            <div className={styles.cardDesc}>
              Learn system design interview patterns, Alex Xu style.
            </div>
            <span className={styles.comingSoon}>Coming soon</span>
          </div>
        </div>
      </div>
    </div>
  )
}
