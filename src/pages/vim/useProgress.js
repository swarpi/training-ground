import { useState, useCallback } from 'react'
import { GROUPS, CHALLENGES_BY_GROUP } from './challenges'

const STORAGE_KEY = 'vim-playground-progress'

const DEFAULTS = {
  completedChallenges: [],
  currentGroup: 'basic-navigation',
  currentChallenge: 'basic-nav-01',
  bestTimes: {},
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return DEFAULTS
    return {
      completedChallenges: Array.isArray(parsed.completedChallenges)
        ? parsed.completedChallenges
        : [],
      currentGroup: parsed.currentGroup || DEFAULTS.currentGroup,
      currentChallenge: parsed.currentChallenge || DEFAULTS.currentChallenge,
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object'
        ? parsed.bestTimes
        : {},
    }
  } catch {
    return DEFAULTS
  }
}

function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch { /* quota exceeded or private mode */ }
}

export default function useProgress() {
  const [state, setState] = useState(loadProgress)

  const markComplete = useCallback((id) => {
    setState(prev => {
      if (prev.completedChallenges.includes(id)) return prev
      const next = {
        ...prev,
        completedChallenges: [...prev.completedChallenges, id],
      }
      saveProgress(next)
      return next
    })
  }, [])

  const setBestTime = useCallback((id, seconds) => {
    setState(prev => {
      const existing = prev.bestTimes[id]
      if (existing !== undefined && existing <= seconds) return prev
      const next = {
        ...prev,
        bestTimes: { ...prev.bestTimes, [id]: seconds },
      }
      saveProgress(next)
      return next
    })
  }, [])

  const resetProgress = useCallback(() => {
    setState(DEFAULTS)
    saveProgress(DEFAULTS)
  }, [])

  const isGroupUnlocked = useCallback((groupIndex) => {
    if (groupIndex === 0) return true
    const prevGroup = GROUPS[groupIndex - 1]
    const prevChallenges = CHALLENGES_BY_GROUP[prevGroup.id] || []
    return prevChallenges.length > 0 &&
      prevChallenges.every(c => state.completedChallenges.includes(c.id))
  }, [state.completedChallenges])

  return {
    completedChallenges: state.completedChallenges,
    currentGroup: state.currentGroup,
    currentChallenge: state.currentChallenge,
    bestTimes: state.bestTimes,
    markComplete,
    setBestTime,
    resetProgress,
    isGroupUnlocked,
  }
}
