// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { mapMode, byteColToCharCol, charColToByteCol } from './rpc.js'

describe('mapMode', () => {
  it.each([
    ['n', 'normal'],
    ['no', 'normal'],
    ['niI', 'normal'],
    ['c', 'normal'],
    ['t', 'normal'],
    ['nt', 'normal'],
    ['i', 'insert'],
    ['ic', 'insert'],
    ['ix', 'insert'],
    ['R', 'insert'],
    ['Rv', 'insert'],
    ['v', 'visual'],
    ['V', 'visual'],
    ['\x16', 'visual'],
    ['s', 'visual'],
    ['S', 'visual'],
    ['\x13', 'visual'],
  ])('maps %j to %s', (short, expected) => {
    expect(mapMode(short)).toBe(expected)
  })

  it('treats missing mode as normal', () => {
    expect(mapMode('')).toBe('normal')
    expect(mapMode(undefined)).toBe('normal')
  })
})

describe('byteColToCharCol', () => {
  it('is identity for ASCII', () => {
    expect(byteColToCharCol('hello', 0)).toBe(0)
    expect(byteColToCharCol('hello', 3)).toBe(3)
    expect(byteColToCharCol('hello', 5)).toBe(5)
  })

  it('handles two-byte characters', () => {
    // 'héllo': h=1 byte, é=2 bytes
    expect(byteColToCharCol('héllo', 1)).toBe(1) // at é
    expect(byteColToCharCol('héllo', 3)).toBe(2) // after é, at first l
  })

  it('handles CJK (three-byte) characters', () => {
    // '日本語x': each CJK char is 3 bytes
    expect(byteColToCharCol('日本語x', 3)).toBe(1)
    expect(byteColToCharCol('日本語x', 9)).toBe(3)
  })

  it('counts astral characters as two UTF-16 units, matching CodeMirror', () => {
    // '🙂ab': emoji is 4 bytes, 2 UTF-16 units
    expect(byteColToCharCol('🙂ab', 4)).toBe(2)
    expect(byteColToCharCol('🙂ab', 5)).toBe(3)
  })

  it('handles empty lines and columns past end of line', () => {
    expect(byteColToCharCol('', 0)).toBe(0)
    expect(byteColToCharCol('', 5)).toBe(0)
    expect(byteColToCharCol('ab', 99)).toBe(2)
    expect(byteColToCharCol('ab', -1)).toBe(0)
  })
})

describe('charColToByteCol', () => {
  it('is identity for ASCII', () => {
    expect(charColToByteCol('hello', 0)).toBe(0)
    expect(charColToByteCol('hello', 4)).toBe(4)
  })

  it('round-trips with byteColToCharCol for multibyte text', () => {
    const line = 'héllo 日本 🙂 wörld'
    for (let ch = 0; ch <= line.length; ch++) {
      const byte = charColToByteCol(line, ch)
      // Astral chars: ch may land inside a surrogate pair; skip those positions
      // (nvim never reports them, since its byte columns sit on codepoint boundaries).
      if (ch > 0 && line.charCodeAt(ch - 1) >= 0xd800 && line.charCodeAt(ch - 1) < 0xdc00) continue
      expect(byteColToCharCol(line, byte)).toBe(ch)
    }
  })

  it('handles empty lines and negative columns', () => {
    expect(charColToByteCol('', 3)).toBe(0)
    expect(charColToByteCol('abc', -1)).toBe(0)
  })
})
