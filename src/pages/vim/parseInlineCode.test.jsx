import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import parseInlineCode from './parseInlineCode'

describe('parseInlineCode', () => {
  it('returns null for null input', () => {
    expect(parseInlineCode(null)).toBeNull()
  })

  it('returns null for empty string', () => {
    expect(parseInlineCode('')).toBeNull()
  })

  it('returns null for undefined input', () => {
    expect(parseInlineCode(undefined)).toBeNull()
  })

  it('returns plain text when no backticks are present', () => {
    const result = parseInlineCode('hello world')
    render(<p>{result}</p>)
    expect(screen.getByText('hello world')).toBeTruthy()
  })

  it('wraps backtick-delimited text in <code> elements', () => {
    const result = parseInlineCode('Use `j` to move down')
    render(<p data-testid="container">{result}</p>)
    const code = screen.getByTestId('container').querySelector('code')
    expect(code).toBeTruthy()
    expect(code.textContent).toBe('j')
  })

  it('handles multiple backtick segments', () => {
    const result = parseInlineCode('Press `G` then `$` to go')
    render(<p data-testid="multi">{result}</p>)
    const codes = screen.getByTestId('multi').querySelectorAll('code')
    expect(codes).toHaveLength(2)
    expect(codes[0].textContent).toBe('G')
    expect(codes[1].textContent).toBe('$')
  })

  it('applies the given className to code elements', () => {
    const result = parseInlineCode('Use `w` here', 'my-class')
    render(<p data-testid="cls">{result}</p>)
    const code = screen.getByTestId('cls').querySelector('code')
    expect(code.className).toBe('my-class')
  })

  it('preserves surrounding text around code segments', () => {
    const result = parseInlineCode('Use `j` to move')
    render(<p data-testid="surround">{result}</p>)
    expect(screen.getByTestId('surround').textContent).toBe('Use j to move')
  })
})
