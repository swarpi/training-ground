import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ChallengeSidebar from './ChallengeSidebar'

const DEFAULTS = {
  completedChallenges: [],
  expandedGroup: null,
  onToggleGroup: () => {},
  activeGroupId: null,
  activeChallengeId: null,
  onSelectChallenge: () => {},
  isGroupUnlocked: (i) => i === 0,
  bestTimes: {},
}

describe('ChallengeSidebar', () => {
  it('renders all group names', () => {
    render(<ChallengeSidebar {...DEFAULTS} />)
    expect(screen.getByText('Basic Navigation')).toBeTruthy()
    expect(screen.getByText('Basic Editing')).toBeTruthy()
    expect(screen.getByText('Intermediate')).toBeTruthy()
    expect(screen.getByText('Advanced')).toBeTruthy()
    expect(screen.getByText('Exam')).toBeTruthy()
  })

  it('shows LOCKED badge for locked groups', () => {
    render(<ChallengeSidebar {...DEFAULTS} />)
    const lockBadges = screen.getAllByText('LOCKED')
    expect(lockBadges.length).toBe(4)
  })

  it('shows challenge count for unlocked group', () => {
    render(<ChallengeSidebar {...DEFAULTS} />)
    expect(screen.getByText('0/6')).toBeTruthy()
  })

  it('shows best time next to exam challenges when expanded', () => {
    const props = {
      ...DEFAULTS,
      expandedGroup: 'exam',
      isGroupUnlocked: () => true,
      bestTimes: { 'exam-01': 45, 'exam-03': 120 },
    }
    render(<ChallengeSidebar {...props} />)
    expect(screen.getByText('45s')).toBeTruthy()
    expect(screen.getByText('120s')).toBeTruthy()
    expect(screen.queryByText('s', { exact: true })).toBeNull()
  })

  it('does not show best time when none recorded', () => {
    const props = {
      ...DEFAULTS,
      expandedGroup: 'exam',
      isGroupUnlocked: () => true,
      bestTimes: {},
    }
    render(<ChallengeSidebar {...props} />)
    expect(screen.queryByText(/^\d+s$/)).toBeNull()
  })

  it('shows checkmarks for completed challenges', () => {
    const props = {
      ...DEFAULTS,
      expandedGroup: 'basic-navigation',
      completedChallenges: ['basic-nav-01', 'basic-nav-02'],
    }
    render(<ChallengeSidebar {...props} />)
    const checks = screen.getAllByText('✓')
    expect(checks).toHaveLength(2)
  })
})
