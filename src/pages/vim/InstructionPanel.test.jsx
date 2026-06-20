import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import InstructionPanel from './InstructionPanel'

const BASE_CHALLENGE = {
  id: 'basic-nav-01',
  group: 'basic-navigation',
  order: 1,
  title: 'Move Down',
  brief: 'Get the cursor onto the last line.',
  instruction: 'Use `j` to move down one line.',
  keys: ['j', 'k', '4j'],
  hint: 'Press j four times.',
  difficulty: 'basic',
  allowedTime: null,
}

describe('InstructionPanel', () => {
  it('returns null when no challenge is provided', () => {
    const { container } = render(
      <InstructionPanel challenge={null} orderLabel="" showHint={false} />
    )
    expect(container.innerHTML).toBe('')
  })

  it('renders the challenge title', () => {
    render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel="01 / 06 · basic navigation"
        showHint={false}
      />
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Move Down'
    )
  })

  it('renders the brief text', () => {
    render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel=""
        showHint={false}
      />
    )
    expect(
      screen.getByText('Get the cursor onto the last line.')
    ).toBeTruthy()
  })

  it('renders inline code chips in the instruction', () => {
    const { container } = render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel=""
        showHint={false}
      />
    )
    const codes = container.querySelectorAll('code')
    const codeTexts = Array.from(codes).map((c) => c.textContent)
    expect(codeTexts).toContain('j')
  })

  it('renders the difficulty badge with correct label', () => {
    render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel=""
        showHint={false}
      />
    )
    expect(screen.getByText('BASIC')).toBeTruthy()
  })

  it('renders the challenge ID', () => {
    render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel=""
        showHint={false}
      />
    )
    expect(screen.getByText('basic-nav-01')).toBeTruthy()
  })

  it('renders kbd key chips', () => {
    const { container } = render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel=""
        showHint={false}
      />
    )
    const kbds = container.querySelectorAll('kbd')
    expect(kbds).toHaveLength(3)
    expect(kbds[0].textContent).toBe('j')
    expect(kbds[1].textContent).toBe('k')
    expect(kbds[2].textContent).toBe('4j')
  })

  it('hides hint box when showHint is false', () => {
    render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel=""
        showHint={false}
      />
    )
    expect(screen.queryByText('Press j four times.')).toBeNull()
  })

  it('shows hint box when showHint is true', () => {
    render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel=""
        showHint={true}
      />
    )
    expect(screen.getByText('Press j four times.')).toBeTruthy()
    expect(screen.getByText('hint')).toBeTruthy()
  })

  it('renders position label for non-exam challenges', () => {
    render(
      <InstructionPanel
        challenge={BASE_CHALLENGE}
        orderLabel="01 / 06 · basic navigation"
        showHint={false}
      />
    )
    expect(
      screen.getByText('01 / 06 · basic navigation')
    ).toBeTruthy()
  })

  it('renders exam timer instead of position label for exam challenges', () => {
    const examChallenge = {
      ...BASE_CHALLENGE,
      id: 'exam-01',
      difficulty: 'exam',
      allowedTime: 120,
    }
    render(
      <InstructionPanel
        challenge={examChallenge}
        orderLabel="01 / 03 · exam"
        showHint={false}
        timeRemaining={90}
      />
    )
    expect(screen.getByText('01:30')).toBeTruthy()
    expect(screen.queryByText('01 / 03 · exam')).toBeNull()
  })

  it('renders timer bar for exam challenges with timeRemaining', () => {
    const examChallenge = {
      ...BASE_CHALLENGE,
      id: 'exam-01',
      difficulty: 'exam',
      allowedTime: 120,
    }
    const { container } = render(
      <InstructionPanel
        challenge={examChallenge}
        orderLabel=""
        showHint={false}
        timeRemaining={60}
      />
    )
    const fill = container.querySelector('[class*="timerBarFill"]')
    expect(fill).toBeTruthy()
    expect(fill.style.width).toBe('50%')
  })

  it('does not render exam timer when timeRemaining is null', () => {
    const examChallenge = {
      ...BASE_CHALLENGE,
      id: 'exam-01',
      difficulty: 'exam',
      allowedTime: 120,
    }
    render(
      <InstructionPanel
        challenge={examChallenge}
        orderLabel="01 / 03 · exam"
        showHint={false}
        timeRemaining={null}
      />
    )
    expect(screen.getByText('01 / 03 · exam')).toBeTruthy()
  })

  it('renders all four difficulty badge variants', () => {
    const difficulties = ['basic', 'intermediate', 'advanced', 'exam']
    const labels = ['BASIC', 'INTERMEDIATE', 'ADVANCED', 'EXAM']

    difficulties.forEach((diff, i) => {
      const { unmount } = render(
        <InstructionPanel
          challenge={{ ...BASE_CHALLENGE, difficulty: diff }}
          orderLabel=""
          showHint={false}
        />
      )
      expect(screen.getByText(labels[i])).toBeTruthy()
      unmount()
    })
  })
})
