import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ChallengeSidebar from './ChallengeSidebar'
import InstructionPanel from './InstructionPanel'
import VimEditorHost from './VimEditorHost'
import ResultOverlay from './ResultOverlay'
import ControlBar from './ControlBar'
import useProgress from './useProgress'
import { verify } from './verify'
import { GROUPS, CHALLENGES_BY_GROUP } from './challenges'
import styles from './VimPlayground.module.css'

const TOTAL_CHALLENGES = GROUPS.reduce((sum, g) => sum + g.total, 0)

// Matches whichever editor is mounted: CodeMirror (emulated) or xterm (real nvim)
const EDITOR_SELECTOR = '.cm-editor, .xterm'

function resolveChallenge(groupId, challengeId) {
  const gId = groupId || 'basic-navigation'
  const challenges = CHALLENGES_BY_GROUP[gId]
  if (!challenges || challenges.length === 0) return { challenge: null, group: null }
  const challenge = challengeId
    ? challenges.find(c => c.id === challengeId) || challenges[0]
    : challenges[0]
  const group = GROUPS.find(g => g.id === gId)
  return { challenge, group }
}

export default function VimPlayground() {
  const { groupId, challengeId } = useParams()
  const navigate = useNavigate()
  const [expandedGroup, setExpandedGroup] = useState(
    groupId || 'basic-navigation'
  )
  const [showHint, setShowHint] = useState(false)
  const [failMessage, setFailMessage] = useState(null)
  const [keystrokeCount, setKeystrokeCount] = useState(0)
  const [showPassToast, setShowPassToast] = useState(false)
  const [aiState, setAiState] = useState('idle')
  const [timeRemaining, setTimeRemaining] = useState(null)
  const editorRef = useRef(null)
  const prevChallengeIdRef = useRef(null)
  const aiTimerRef = useRef(null)
  const toastTimerRef = useRef(null)
  const timerRef = useRef(null)
  const timeRemainingRef = useRef(null)

  const { completedChallenges, isGroupUnlocked, markComplete, bestTimes, setBestTime } = useProgress()
  const completed = completedChallenges.length
  const pct = (completed / TOTAL_CHALLENGES) * 100

  useEffect(() => {
    if (groupId || challengeId) return
    for (let i = 0; i < GROUPS.length; i++) {
      if (!isGroupUnlocked(i)) break
      const challenges = CHALLENGES_BY_GROUP[GROUPS[i].id]
      const first = challenges.find(c => !completedChallenges.includes(c.id))
      if (first) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- batched with navigate redirect
        setExpandedGroup(GROUPS[i].id)
        navigate(`/vim/${GROUPS[i].id}/${first.id}`, { replace: true })
        return
      }
    }
    for (let i = GROUPS.length - 1; i >= 0; i--) {
      if (isGroupUnlocked(i)) {
        const challenges = CHALLENGES_BY_GROUP[GROUPS[i].id]
        setExpandedGroup(GROUPS[i].id)
        navigate(`/vim/${GROUPS[i].id}/${challenges[challenges.length - 1].id}`, { replace: true })
        return
      }
    }
  }, [groupId, challengeId, completedChallenges, isGroupUnlocked, navigate])

  const { challenge, group } = useMemo(
    () => resolveChallenge(groupId, challengeId),
    [groupId, challengeId]
  )

  const orderLabel = useMemo(() => {
    if (!challenge || !group) return ''
    const pad = n => String(n).padStart(2, '0')
    return `${pad(challenge.order)} / ${pad(group.total)} · ${group.name.toLowerCase()}`
  }, [challenge, group])

  const isComplete = challenge
    ? completedChallenges.includes(challenge.id)
    : false

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback((seconds) => {
    stopTimer()
    setTimeRemaining(seconds)
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          timerRef.current = null
          setFailMessage("Time's up! Reset and try again.")
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }, [stopTimer])

  const handleEditorActivity = useCallback(() => {
    setFailMessage(null)
  }, [])

  const handleCheck = useCallback(async () => {
    if (!challenge || !editorRef.current) return
    // Real-nvim handle methods are async (RPC round trip); the CodeMirror
    // handle returns plain values, which await passes through unchanged.
    const [buffer, cursor] = await Promise.all([
      editorRef.current.getBuffer(),
      editorRef.current.getCursor(),
    ])
    const result = verify(challenge, { buffer, cursor })
    if (result.pass) {
      if (challenge.allowedTime && timeRemainingRef.current != null) {
        stopTimer()
        const elapsed = challenge.allowedTime - timeRemainingRef.current
        setBestTime(challenge.id, elapsed)
      }
      setFailMessage(null)
      setShowPassToast(true)
      clearTimeout(toastTimerRef.current)
      toastTimerRef.current = setTimeout(() => setShowPassToast(false), 2800)
      markComplete(challenge.id)
      if (challenge.ai) {
        setAiState('loading')
        clearTimeout(aiTimerRef.current)
        aiTimerRef.current = setTimeout(() => setAiState('done'), 1100)
      }
    } else {
      setFailMessage(result.message)
    }
  }, [challenge, markComplete, stopTimer, setBestTime])

  if (challenge?.id !== prevChallengeIdRef.current) {
    prevChallengeIdRef.current = challenge?.id
    if (showHint) setShowHint(false)
    if (failMessage) setFailMessage(null)
    if (keystrokeCount !== 0) setKeystrokeCount(0)
    if (showPassToast) setShowPassToast(false)
    if (aiState !== 'idle') setAiState('idle')
    if (challenge?.allowedTime && !completedChallenges.includes(challenge.id)) {
      setTimeRemaining(challenge.allowedTime)
    } else {
      setTimeRemaining(null)
    }
  }

  useEffect(() => {
    return () => {
      clearTimeout(aiTimerRef.current)
      clearTimeout(toastTimerRef.current)
      clearInterval(timerRef.current)
    }
  }, [challenge?.id])

  useEffect(() => {
    if (!challenge?.allowedTime || completedChallenges.includes(challenge?.id)) return
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          timerRef.current = null
          setFailMessage("Time's up! Reset and try again.")
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge?.id, challenge?.allowedTime])

  useEffect(() => {
    timeRemainingRef.current = timeRemaining
  }, [timeRemaining])

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        handleCheck()
        return
      }
      if (e.key === 'r' && e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        const editorEl = document.querySelector(EDITOR_SELECTOR)
        if (editorEl && editorEl.contains(document.activeElement)) return
        e.preventDefault()
        editorRef.current?.resetToChallenge(challenge)
        setFailMessage(null)
        setKeystrokeCount(0)
        if (challenge?.allowedTime && !completedChallenges.includes(challenge.id)) startTimer(challenge.allowedTime)
        return
      }
      if (e.key === '?') {
        const editorEl = document.querySelector(EDITOR_SELECTOR)
        if (editorEl && editorEl.contains(document.activeElement)) return
        e.preventDefault()
        setShowHint(h => !h)
        return
      }
      // Keystrokes inside the real-nvim terminal never reach this listener
      // (xterm stops propagation); RealVimEditor reports them via onKeystroke.
      // Keep this selector CodeMirror-only so terminal keys aren't counted twice.
      const editorEl = document.querySelector('.cm-editor')
      if (editorEl && editorEl.contains(document.activeElement)) {
        if (e.key.length === 1 || ['Escape', 'Backspace', 'Enter'].includes(e.key)) {
          setKeystrokeCount(c => c + 1)
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleCheck, challenge, startTimer, completedChallenges])

  const handleNext = useCallback(() => {
    if (!challenge || !group) return
    const challenges = CHALLENGES_BY_GROUP[group.id]
    const idx = challenges.findIndex(c => c.id === challenge.id)
    if (idx < challenges.length - 1) {
      const next = challenges[idx + 1]
      setShowHint(false)
      setFailMessage(null)
      navigate(`/vim/${group.id}/${next.id}`)
    } else {
      const gi = GROUPS.findIndex(g => g.id === group.id)
      if (gi < GROUPS.length - 1) {
        const nextGroup = GROUPS[gi + 1]
        const nextChallenges = CHALLENGES_BY_GROUP[nextGroup.id]
        if (nextChallenges && nextChallenges.length > 0) {
          setShowHint(false)
          setFailMessage(null)
          setExpandedGroup(nextGroup.id)
          navigate(`/vim/${nextGroup.id}/${nextChallenges[0].id}`)
        }
      }
    }
  }, [challenge, group, navigate])

  function handleToggleGroup(id) {
    setExpandedGroup(prev => (prev === id ? null : id))
  }

  function handleSelectChallenge(gId, cId) {
    setExpandedGroup(gId)
    setShowHint(false)
    setFailMessage(null)
    navigate(`/vim/${gId}/${cId}`)
  }

  return (
    <>
      <div className={styles.mobileMessage}>
        <div className={styles.mobileInner}>
          <div className={styles.mobileTitle}>Vim Playground</div>
          <div className={styles.mobileText}>
            Best experienced on desktop. Vim training requires a physical keyboard and a wider viewport.
          </div>
        </div>
      </div>
      <div className={styles.shell}>
        <header className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <div className={styles.wordmark}>:</div>
            <div className={styles.topBarTitle}>Training Ground</div>
            <div className={styles.topBarDivider}>/</div>
            <div className={styles.topBarModule}>vim</div>
          </div>
          <div className={styles.topBarRight}>
            <div className={styles.progressGroup}>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className={styles.progressLabel}>
                {completed}/26 solved
              </div>
            </div>
          </div>
        </header>
        <div className={styles.body}>
          <ChallengeSidebar
            completedChallenges={completedChallenges}
            expandedGroup={expandedGroup}
            onToggleGroup={handleToggleGroup}
            activeGroupId={groupId || null}
            activeChallengeId={challengeId || null}
            onSelectChallenge={handleSelectChallenge}
            isGroupUnlocked={isGroupUnlocked}
            bestTimes={bestTimes}
          />
          <main className={styles.mainColumn}>
            <InstructionPanel
              challenge={challenge}
              orderLabel={orderLabel}
              showHint={showHint}
              timeRemaining={timeRemaining}
            />
            <VimEditorHost
              ref={editorRef}
              challenge={challenge}
              hideHint={!!failMessage || aiState !== 'idle'}
              onActivity={handleEditorActivity}
              onKeystroke={() => setKeystrokeCount(c => c + 1)}
            />
            <ResultOverlay
              failMessage={failMessage}
              showPassToast={showPassToast}
              keystrokeCount={keystrokeCount}
              challengeId={challenge?.id || ''}
              aiState={aiState}
              aiText={challenge?.ai || null}
              onToastDismiss={() => setShowPassToast(false)}
              elapsedTime={
                challenge?.allowedTime && timeRemaining != null
                  ? challenge.allowedTime - timeRemaining
                  : null
              }
              isExam={challenge?.difficulty === 'exam'}
            />
            <ControlBar
              onCheck={handleCheck}
              onReset={() => {
                editorRef.current?.resetToChallenge(challenge)
                setFailMessage(null)
                setKeystrokeCount(0)
                if (challenge?.allowedTime && !completedChallenges.includes(challenge.id)) startTimer(challenge.allowedTime)
              }}
              onToggleHint={() => setShowHint(h => !h)}
              showHint={showHint}
              showNext={isComplete}
              onNext={handleNext}
              keystrokeCount={keystrokeCount}
            />
          </main>
        </div>
      </div>
    </>
  )
}
