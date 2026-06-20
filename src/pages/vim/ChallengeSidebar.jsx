import { GROUPS, CHALLENGES_BY_GROUP } from './challenges'
import styles from './ChallengeSidebar.module.css'

function getGroupDotStyle(unlocked, doneCount, total) {
  if (!unlocked) return { background: '#cfc6b8' }
  if (doneCount === total) return { background: 'var(--done)' }
  if (doneCount > 0) return { background: 'var(--accent)' }
  return { background: 'transparent', border: '1.5px solid #cabfae' }
}

function getChallengeDotStyle(challengeId, activeChallengeId, completedChallenges) {
  if (completedChallenges.includes(challengeId)) return { background: 'var(--done)' }
  if (challengeId === activeChallengeId) return { background: 'var(--accent)' }
  return { background: 'transparent', border: '1.5px solid #cabfae' }
}

function LockIcon() {
  return (
    <svg width="9" height="11" viewBox="0 0 9 11" fill="none">
      <rect x="0.6" y="4.4" width="7.8" height="6" rx="0.6" fill="#cfc6b8" />
      <path d="M2.2 4.4V3.1a2.3 2.3 0 0 1 4.6 0v1.3" stroke="#cfc6b8" strokeWidth="1.1" />
    </svg>
  )
}

export default function ChallengeSidebar({
  completedChallenges,
  expandedGroup,
  onToggleGroup,
  activeGroupId,
  activeChallengeId,
  onSelectChallenge,
  isGroupUnlocked,
  bestTimes,
}) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.headerLabel}>Challenge Groups</div>
      </div>
      <div className={`${styles.scrollList} tg-scroll`}>
        {GROUPS.map((group, index) => {
          const unlocked = isGroupUnlocked(index)
          const expanded = expandedGroup === group.id && unlocked
          const challenges = CHALLENGES_BY_GROUP[group.id] || []
          const doneCount = challenges.filter(c => completedChallenges.includes(c.id)).length

          let headerClass = styles.groupHeader
          if (!unlocked) headerClass = styles.groupHeaderLocked
          else if (expanded) headerClass = styles.groupHeaderExpanded

          return (
            <div key={group.id} className={styles.group}>
              <button
                className={headerClass}
                onClick={unlocked ? () => onToggleGroup(group.id) : undefined}
              >
                <span
                  className={styles.groupDot}
                  style={getGroupDotStyle(unlocked, doneCount, group.total)}
                />
                <span className={styles.groupName}>{group.name}</span>
                {unlocked ? (
                  <>
                    <span className={styles.groupCount}>
                      {doneCount}/{group.total}
                    </span>
                    <span className={styles.groupChevron}>
                      {expanded ? '▾' : '▸'}
                    </span>
                  </>
                ) : (
                  <span className={styles.lockBadge}>
                    <LockIcon />
                    LOCKED
                  </span>
                )}
              </button>
              {expanded && challenges.length > 0 && (
                <div className={styles.challengeList}>
                  {challenges.map(challenge => {
                    const isActive =
                      activeGroupId === group.id &&
                      activeChallengeId === challenge.id
                    const isDone = completedChallenges.includes(challenge.id)

                    return (
                      <button
                        key={challenge.id}
                        className={
                          isActive
                            ? styles.challengeRowActive
                            : styles.challengeRow
                        }
                        onClick={() => onSelectChallenge(group.id, challenge.id)}
                      >
                        <span
                          className={styles.challengeDot}
                          style={getChallengeDotStyle(
                            challenge.id,
                            activeChallengeId,
                            completedChallenges
                          )}
                        />
                        <span className={styles.challengeOrder}>
                          {String(challenge.order).padStart(2, '0')}
                        </span>
                        <span
                          className={
                            isActive
                              ? styles.challengeTitleActive
                              : styles.challengeTitle
                          }
                        >
                          {challenge.title}
                        </span>
                        {isDone && <span className={styles.checkmark}>✓</span>}
                        {bestTimes[challenge.id] != null && (
                          <span className={styles.bestTime}>{bestTimes[challenge.id]}s</span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}
