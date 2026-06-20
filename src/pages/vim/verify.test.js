import { describe, it, expect } from 'vitest'
import { verify } from './verify'

function ch(expected) {
  return { expected }
}

describe('verify', () => {
  it('passes when buffer matches and cursor is null', () => {
    const challenge = ch({ buffer: 'hello world', cursor: null })
    const state = { buffer: 'hello world', cursor: { line: 0, ch: 5 } }
    expect(verify(challenge, state)).toEqual({ pass: true })
  })

  it('passes when cursor matches and buffer is null', () => {
    const challenge = ch({ buffer: null, cursor: { line: 2, ch: 0 } })
    const state = { buffer: 'anything', cursor: { line: 2, ch: 0 } }
    expect(verify(challenge, state)).toEqual({ pass: true })
  })

  it('passes when both buffer and cursor match', () => {
    const challenge = ch({ buffer: 'abc\ndef', cursor: { line: 1, ch: 2 } })
    const state = { buffer: 'abc\ndef', cursor: { line: 1, ch: 2 } }
    expect(verify(challenge, state)).toEqual({ pass: true })
  })

  it('passes when both expected fields are null', () => {
    const challenge = ch({ buffer: null, cursor: null })
    const state = { buffer: 'anything', cursor: { line: 5, ch: 3 } }
    expect(verify(challenge, state)).toEqual({ pass: true })
  })

  it('fails with buffer message when buffer differs', () => {
    const challenge = ch({ buffer: 'hello\nworld', cursor: null })
    const state = { buffer: 'hello\nwrong', cursor: { line: 0, ch: 0 } }
    const result = verify(challenge, state)
    expect(result.pass).toBe(false)
    expect(result.message).toBe('Line 2 should be “world”, got “wrong”.')
  })

  it('fails with cursor message when cursor differs', () => {
    const challenge = ch({ buffer: null, cursor: { line: 3, ch: 5 } })
    const state = { buffer: 'x', cursor: { line: 1, ch: 2 } }
    const result = verify(challenge, state)
    expect(result.pass).toBe(false)
    expect(result.message).toBe(
      'Cursor is at line 2, col 3 — expected line 4, col 6.'
    )
  })

  it('prioritizes buffer error when both fail', () => {
    const challenge = ch({ buffer: 'correct', cursor: { line: 0, ch: 7 } })
    const state = { buffer: 'wrong', cursor: { line: 1, ch: 0 } }
    const result = verify(challenge, state)
    expect(result.pass).toBe(false)
    expect(result.message).toContain('Line 1 should be')
  })

  it('normalizes trailing whitespace per line', () => {
    const challenge = ch({ buffer: 'hello   \nworld  ', cursor: null })
    const state = { buffer: 'hello\nworld', cursor: { line: 0, ch: 0 } }
    expect(verify(challenge, state)).toEqual({ pass: true })
  })

  it('normalizes trailing newlines', () => {
    const challenge = ch({ buffer: 'hello\n\n\n', cursor: null })
    const state = { buffer: 'hello', cursor: { line: 0, ch: 0 } }
    expect(verify(challenge, state)).toEqual({ pass: true })
  })

  it('normalizes \\r\\n to \\n', () => {
    const challenge = ch({ buffer: 'line1\r\nline2', cursor: null })
    const state = { buffer: 'line1\nline2', cursor: { line: 0, ch: 0 } }
    expect(verify(challenge, state)).toEqual({ pass: true })
  })

  it('reports first differing line in buffer mismatch', () => {
    const challenge = ch({ buffer: 'a\nb\nc\nd', cursor: null })
    const state = { buffer: 'a\nb\nX\nd', cursor: { line: 0, ch: 0 } }
    const result = verify(challenge, state)
    expect(result.pass).toBe(false)
    expect(result.message).toBe('Line 3 should be “c”, got “X”.')
  })
})
