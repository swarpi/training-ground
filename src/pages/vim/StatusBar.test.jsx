import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBar from './StatusBar'

const defaults = {
  mode: 'normal',
  challengeId: 'basic-nav-01',
  cursorLine: 1,
  cursorCol: 1,
  pendingKeys: '',
  filePosition: 'Top',
}

describe('StatusBar', () => {
  it('renders NORMAL mode label', () => {
    render(<StatusBar {...defaults} />)
    expect(screen.getByText('-- NORMAL --')).toBeTruthy()
  })

  it('renders INSERT mode label', () => {
    render(<StatusBar {...defaults} mode="insert" />)
    expect(screen.getByText('-- INSERT --')).toBeTruthy()
  })

  it('renders VISUAL mode label', () => {
    render(<StatusBar {...defaults} mode="visual" />)
    expect(screen.getByText('-- VISUAL --')).toBeTruthy()
  })

  it('displays filename from challengeId', () => {
    render(<StatusBar {...defaults} challengeId="adv-03" />)
    expect(screen.getByText('adv-03.txt')).toBeTruthy()
  })

  it('shows cursor position as Ln/Col', () => {
    render(<StatusBar {...defaults} cursorLine={5} cursorCol={12} />)
    expect(screen.getByText('Ln 5, Col 12')).toBeTruthy()
  })

  it('shows pending command text', () => {
    render(<StatusBar {...defaults} pendingKeys="d" />)
    expect(screen.getByText('d')).toBeTruthy()
  })

  it('shows utf-8 encoding label', () => {
    render(<StatusBar {...defaults} />)
    expect(screen.getByText('utf-8')).toBeTruthy()
  })

  it('displays file position Top', () => {
    render(<StatusBar {...defaults} filePosition="Top" />)
    expect(screen.getByText('Top')).toBeTruthy()
  })

  it('displays file position Bot', () => {
    render(<StatusBar {...defaults} filePosition="Bot" />)
    expect(screen.getByText('Bot')).toBeTruthy()
  })

  it('displays file position percentage', () => {
    render(<StatusBar {...defaults} filePosition="45%" />)
    expect(screen.getByText('45%')).toBeTruthy()
  })

  it('displays file position All', () => {
    render(<StatusBar {...defaults} filePosition="All" />)
    expect(screen.getByText('All')).toBeTruthy()
  })
})
