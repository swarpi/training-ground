import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { verify } from './verify'
import VimPlayground from './VimPlayground'

vi.mock('./verify', () => ({
  verify: vi.fn(() => ({ pass: false, message: 'not matched' })),
}))

vi.mock('./VimEditorHost', async () => {
  const React = await import('react')
  return {
    default: React.forwardRef(function MockVimEditor(_props, ref) {
      const bufferRef = React.useRef(_props.challenge?.startBuffer || '')
      const cursorRef = React.useRef(_props.challenge?.startCursor || { line: 0, ch: 0 })
      React.useImperativeHandle(ref, () => ({
        getBuffer: () => bufferRef.current,
        getCursor: () => cursorRef.current,
        getMode: () => 'normal',
        resetToChallenge: (ch) => {
          bufferRef.current = ch.startBuffer
          cursorRef.current = ch.startCursor
        },
        focus: () => {},
      }))
      return <div data-testid="mock-editor" />
    }),
  }
})

const STORAGE_KEY = 'vim-playground-progress'

const ALL_CHALLENGE_IDS = [
  'basic-nav-01', 'basic-nav-02', 'basic-nav-03', 'basic-nav-04', 'basic-nav-05', 'basic-nav-06',
  'basic-edit-01', 'basic-edit-02', 'basic-edit-03', 'basic-edit-04', 'basic-edit-05', 'basic-edit-06',
  'inter-01', 'inter-02', 'inter-03', 'inter-04', 'inter-05', 'inter-06',
  'adv-01', 'adv-02', 'adv-03', 'adv-04', 'adv-05',
]

function seedAllComplete() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    completedChallenges: ALL_CHALLENGE_IDS,
    currentGroup: 'exam',
    currentChallenge: 'exam-01',
    bestTimes: {},
  }))
}

function renderAtExam(challengeId = 'exam-01') {
  return render(
    <MemoryRouter initialEntries={[`/vim/exam/${challengeId}`]}>
      <Routes>
        <Route path="/vim/:groupId/:challengeId" element={<VimPlayground />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('VimPlayground — exam timer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    seedAllComplete()
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.removeItem(STORAGE_KEY)
  })

  it('starts countdown timer when exam challenge loads', () => {
    renderAtExam()
    expect(screen.getByText('02:00')).toBeTruthy()
  })

  it('counts down each second', () => {
    renderAtExam()
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByText('01:57')).toBeTruthy()
  })

  it('auto-fails with message when timer reaches 0', () => {
    renderAtExam()
    act(() => vi.advanceTimersByTime(120_000))
    expect(screen.getByText("Time's up! Reset and try again.")).toBeTruthy()
  })

  it('shows 00:00 when timer expires', () => {
    renderAtExam()
    act(() => vi.advanceTimersByTime(120_000))
    expect(screen.getByText('00:00')).toBeTruthy()
  })

  it('resets timer when Reset button is clicked', () => {
    renderAtExam()
    act(() => vi.advanceTimersByTime(10_000))
    expect(screen.getByText('01:50')).toBeTruthy()

    const resetBtn = screen.getByText(/Reset/)
    act(() => resetBtn.click())
    expect(screen.getByText('02:00')).toBeTruthy()
  })

  it('clears fail message on Reset after time-out', () => {
    renderAtExam()
    act(() => vi.advanceTimersByTime(120_000))
    expect(screen.getByText("Time's up! Reset and try again.")).toBeTruthy()

    const resetBtn = screen.getAllByText(/Reset/).find(el => el.tagName === 'BUTTON')
    act(() => resetBtn.click())
    expect(screen.queryByText("Time's up! Reset and try again.")).toBeNull()
  })

  it('stops timer on successful Check', async () => {
    verify.mockReturnValue({ pass: true })
    renderAtExam()

    act(() => vi.advanceTimersByTime(5000))
    expect(screen.getByText('01:55')).toBeTruthy()

    const checkBtn = screen.getByText(/Check/)
    // handleCheck awaits the editor state; flush its microtasks before advancing timers
    await act(async () => checkBtn.click())

    act(() => vi.advanceTimersByTime(10_000))
    expect(screen.getByText('01:55')).toBeTruthy()

    verify.mockReturnValue({ pass: false, message: 'not matched' })
  })
})
