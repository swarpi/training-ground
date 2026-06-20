import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import VimEditor from './VimEditor'

const challenge = {
  id: 'basic-nav-01',
  title: 'Move Down',
  startBuffer: 'line 1\nline 2\nline 3\nline 4\nline 5',
  startCursor: { line: 0, ch: 0 },
  expected: { buffer: null, cursor: { line: 4, ch: 0 } },
}

describe('VimEditor', () => {
  it('renders without crashing', () => {
    const { container } = render(<VimEditor challenge={challenge} />)
    expect(container.querySelector('.editorWrapper')).toBeTruthy()
  })

  it('renders the StatusBar with challenge filename', () => {
    render(<VimEditor challenge={challenge} />)
    expect(screen.getByText('basic-nav-01.txt')).toBeTruthy()
  })

  it('renders utf-8 label in status bar', () => {
    render(<VimEditor challenge={challenge} />)
    expect(screen.getByText('utf-8')).toBeTruthy()
  })

  it('shows NORMAL mode label initially', () => {
    render(<VimEditor challenge={challenge} />)
    expect(screen.getByText('-- NORMAL --')).toBeTruthy()
  })

  it('renders focus hint when editor is not focused', () => {
    render(<VimEditor challenge={challenge} />)
    expect(
      screen.getByText(/click the editor, then use vim keys/)
    ).toBeTruthy()
  })

  it('exposes getBuffer via ref', () => {
    const ref = createRef()
    render(<VimEditor ref={ref} challenge={challenge} />)
    const buffer = ref.current.getBuffer()
    expect(buffer).toBe(challenge.startBuffer)
  })

  it('exposes getMode returning normal initially', () => {
    const ref = createRef()
    render(<VimEditor ref={ref} challenge={challenge} />)
    expect(ref.current.getMode()).toBe('normal')
  })

  it('exposes getCursor returning startCursor', () => {
    const ref = createRef()
    render(<VimEditor ref={ref} challenge={challenge} />)
    const cursor = ref.current.getCursor()
    expect(cursor.line).toBe(0)
    expect(cursor.ch).toBe(0)
  })

  it('resets content when resetToChallenge is called', () => {
    const ref = createRef()
    render(<VimEditor ref={ref} challenge={challenge} />)

    const newChallenge = {
      ...challenge,
      id: 'basic-nav-02',
      startBuffer: 'new content',
      startCursor: { line: 0, ch: 0 },
    }
    ref.current.resetToChallenge(newChallenge)
    expect(ref.current.getBuffer()).toBe('new content')
  })

  it('exposes focus method', () => {
    const ref = createRef()
    render(<VimEditor ref={ref} challenge={challenge} />)
    expect(typeof ref.current.focus).toBe('function')
  })
})
