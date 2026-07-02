import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useProgress from './useProgress'

const STORAGE_KEY = 'vim-playground-progress'

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY)
})

describe('useProgress', () => {
  describe('markComplete', () => {
    it('adds a challenge to completedChallenges', () => {
      const { result } = renderHook(() => useProgress())
      act(() => result.current.markComplete('basic-nav-01'))
      expect(result.current.completedChallenges).toContain('basic-nav-01')
    })

    it('does not duplicate if already completed', () => {
      const { result } = renderHook(() => useProgress())
      act(() => result.current.markComplete('basic-nav-01'))
      act(() => result.current.markComplete('basic-nav-01'))
      expect(
        result.current.completedChallenges.filter(id => id === 'basic-nav-01')
      ).toHaveLength(1)
    })
  })

  describe('setBestTime', () => {
    it('records a best time for a challenge', () => {
      const { result } = renderHook(() => useProgress())
      act(() => result.current.setBestTime('exam-01', 45))
      expect(result.current.bestTimes['exam-01']).toBe(45)
    })

    it('updates when new time is faster', () => {
      const { result } = renderHook(() => useProgress())
      act(() => result.current.setBestTime('exam-01', 45))
      act(() => result.current.setBestTime('exam-01', 30))
      expect(result.current.bestTimes['exam-01']).toBe(30)
    })

    it('does not update when new time is slower', () => {
      const { result } = renderHook(() => useProgress())
      act(() => result.current.setBestTime('exam-01', 30))
      act(() => result.current.setBestTime('exam-01', 45))
      expect(result.current.bestTimes['exam-01']).toBe(30)
    })

    it('does not update when new time is equal', () => {
      const { result } = renderHook(() => useProgress())
      act(() => result.current.setBestTime('exam-01', 30))
      act(() => result.current.setBestTime('exam-01', 30))
      expect(result.current.bestTimes['exam-01']).toBe(30)
    })
  })

  describe('isGroupUnlocked', () => {
    it('always unlocks the first group', () => {
      const { result } = renderHook(() => useProgress())
      expect(result.current.isGroupUnlocked(0)).toBe(true)
    })

    it('locks group 1 when group 0 is incomplete', () => {
      const { result } = renderHook(() => useProgress())
      expect(result.current.isGroupUnlocked(1)).toBe(false)
    })

    it('unlocks group 1 when all group 0 challenges are complete', () => {
      const { result } = renderHook(() => useProgress())
      act(() => {
        for (let i = 1; i <= 6; i++) {
          result.current.markComplete(`basic-nav-0${i}`)
        }
      })
      expect(result.current.isGroupUnlocked(1)).toBe(true)
    })
  })

  describe('localStorage persistence', () => {
    it('persists completed challenges across hook re-mounts', () => {
      const { result, unmount } = renderHook(() => useProgress())
      act(() => result.current.markComplete('basic-nav-01'))
      unmount()

      const { result: result2 } = renderHook(() => useProgress())
      expect(result2.current.completedChallenges).toContain('basic-nav-01')
    })

    it('persists best times across hook re-mounts', () => {
      const { result, unmount } = renderHook(() => useProgress())
      act(() => result.current.setBestTime('exam-01', 42))
      unmount()

      const { result: result2 } = renderHook(() => useProgress())
      expect(result2.current.bestTimes['exam-01']).toBe(42)
    })

    it('returns defaults when localStorage is empty', () => {
      const { result } = renderHook(() => useProgress())
      expect(result.current.completedChallenges).toEqual([])
      expect(result.current.bestTimes).toEqual({})
    })

    it('returns defaults when localStorage has invalid JSON', () => {
      localStorage.setItem(STORAGE_KEY, 'not-json')
      const { result } = renderHook(() => useProgress())
      expect(result.current.completedChallenges).toEqual([])
    })
  })

  describe('resetProgress', () => {
    it('clears all progress', () => {
      const { result } = renderHook(() => useProgress())
      act(() => {
        result.current.markComplete('basic-nav-01')
        result.current.setBestTime('exam-01', 30)
      })
      act(() => result.current.resetProgress())
      expect(result.current.completedChallenges).toEqual([])
      expect(result.current.bestTimes).toEqual({})
    })
  })
})
