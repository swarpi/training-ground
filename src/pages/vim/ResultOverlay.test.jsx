import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ResultOverlay from './ResultOverlay'
import { CHALLENGES_BY_GROUP } from './challenges'

const noop = () => {}

describe('ResultOverlay', () => {
  describe('PassToast', () => {
    it('renders when showPassToast is true', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={true}
          keystrokeCount={5}
          challengeId="basic-nav-01"
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.getByText('Correct!')).toBeTruthy()
      expect(screen.getByText(/5 keystrokes/)).toBeTruthy()
      expect(screen.getByText(/basic-nav-01/)).toBeTruthy()
    })

    it('does not render when showPassToast is false', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={false}
          keystrokeCount={0}
          challengeId=""
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.queryByText('Correct!')).toBeNull()
    })

    it('renders checkmark icon', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={true}
          keystrokeCount={0}
          challengeId="test"
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.getByText('✓')).toBeTruthy()
    })
  })

  describe('FailStrip', () => {
    it('renders fail message when failMessage is set', () => {
      render(
        <ResultOverlay
          failMessage="Cursor is at line 1, col 1 — expected line 5, col 1."
          showPassToast={false}
          keystrokeCount={0}
          challengeId=""
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.getByText('not yet')).toBeTruthy()
      expect(screen.getByText(/Cursor is at line 1/)).toBeTruthy()
    })

    it('does not render when failMessage is null', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={false}
          keystrokeCount={0}
          challengeId=""
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.queryByText('not yet')).toBeNull()
    })
  })

  describe('AiCoachPanel', () => {
    it('renders shimmer loading state', () => {
      const { container } = render(
        <ResultOverlay
          failMessage={null}
          showPassToast={false}
          keystrokeCount={0}
          challengeId=""
          aiState="loading"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.getByText('AI Coach')).toBeTruthy()
      expect(container.querySelector('[class*="aiShimmer"]')).toBeTruthy()
    })

    it('renders tip text when done', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={false}
          keystrokeCount={0}
          challengeId=""
          aiState="done"
          aiText="Tip: `4j` reaches the last line in two keystrokes."
          onToastDismiss={noop}
        />
      )
      expect(screen.getByText('AI Coach')).toBeTruthy()
      expect(screen.getByText(/reaches the last line/)).toBeTruthy()
      expect(screen.getByText('4j')).toBeTruthy()
    })

    it('does not render when aiState is idle', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={false}
          keystrokeCount={0}
          challengeId=""
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.queryByText('AI Coach')).toBeNull()
    })
  })

  describe('exam elapsed time', () => {
    it('shows elapsed time for exam challenges', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={true}
          keystrokeCount={5}
          challengeId="exam-01"
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
          elapsedTime={45}
          isExam={true}
        />
      )
      expect(screen.getByText(/45s/)).toBeTruthy()
      expect(screen.getByText(/5 keystrokes/)).toBeTruthy()
    })

    it('does not show elapsed time for non-exam challenges', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={true}
          keystrokeCount={5}
          challengeId="basic-nav-01"
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
          elapsedTime={null}
          isExam={false}
        />
      )
      const sub = screen.getByText(/5 keystrokes/)
      expect(sub.textContent).toBe('5 keystrokes · basic-nav-01')
    })
  })

  describe('challenge data', () => {
    it('every challenge has a non-empty ai field', () => {
      for (const [groupId, challenges] of Object.entries(CHALLENGES_BY_GROUP)) {
        for (const ch of challenges) {
          expect(ch.ai, `${groupId}/${ch.id} missing ai field`).toBeTruthy()
        }
      }
    })
  })

  describe('mutual exclusivity', () => {
    it('renders pass toast and AI coach simultaneously', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={true}
          keystrokeCount={3}
          challengeId="test-01"
          aiState="loading"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.getByText('Correct!')).toBeTruthy()
      expect(screen.getByText('AI Coach')).toBeTruthy()
    })

    it('does not render fail strip when pass toast is showing', () => {
      render(
        <ResultOverlay
          failMessage={null}
          showPassToast={true}
          keystrokeCount={0}
          challengeId="test"
          aiState="idle"
          aiText={null}
          onToastDismiss={noop}
        />
      )
      expect(screen.getByText('Correct!')).toBeTruthy()
      expect(screen.queryByText('not yet')).toBeNull()
    })
  })
})
