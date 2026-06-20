import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ControlBar from './ControlBar'

const noop = () => {}

describe('ControlBar', () => {
  it('renders Check, Reset, and Show Hint buttons', () => {
    render(
      <ControlBar
        onCheck={noop}
        onReset={noop}
        onToggleHint={noop}
        showHint={false}
        showNext={false}
        onNext={noop}
      />
    )
    expect(screen.getByText(/^Check/)).toBeTruthy()
    expect(screen.getByText(/^Reset/)).toBeTruthy()
    expect(screen.getByText(/Show Hint/)).toBeTruthy()
  })

  it('shows shortcut labels on buttons', () => {
    render(
      <ControlBar
        onCheck={noop}
        onReset={noop}
        onToggleHint={noop}
        showHint={false}
        showNext={false}
        onNext={noop}
      />
    )
    expect(screen.getByText('⌘↵')).toBeTruthy()
    expect(screen.getByText('⌃R')).toBeTruthy()
    expect(screen.getByText('?')).toBeTruthy()
  })

  it('shows "Hide Hint" when showHint is true', () => {
    render(
      <ControlBar
        onCheck={noop}
        onReset={noop}
        onToggleHint={noop}
        showHint={true}
        showNext={false}
        onNext={noop}
      />
    )
    expect(screen.getByText(/Hide Hint/)).toBeTruthy()
    expect(screen.queryByText(/Show Hint/)).toBeNull()
  })

  it('does not render Next button when showNext is false', () => {
    render(
      <ControlBar
        onCheck={noop}
        onReset={noop}
        onToggleHint={noop}
        showHint={false}
        showNext={false}
        onNext={noop}
      />
    )
    expect(screen.queryByText(/Next challenge/)).toBeNull()
  })

  it('renders Next button when showNext is true', () => {
    render(
      <ControlBar
        onCheck={noop}
        onReset={noop}
        onToggleHint={noop}
        showHint={false}
        showNext={true}
        onNext={noop}
      />
    )
    expect(screen.getByText(/Next challenge/)).toBeTruthy()
  })

  it('calls onCheck when Check is clicked', () => {
    const onCheck = vi.fn()
    render(
      <ControlBar
        onCheck={onCheck}
        onReset={noop}
        onToggleHint={noop}
        showHint={false}
        showNext={false}
        onNext={noop}
      />
    )
    fireEvent.click(screen.getByText(/^Check/).closest('button'))
    expect(onCheck).toHaveBeenCalledOnce()
  })

  it('calls onReset when Reset is clicked', () => {
    const onReset = vi.fn()
    render(
      <ControlBar
        onCheck={noop}
        onReset={onReset}
        onToggleHint={noop}
        showHint={false}
        showNext={false}
        onNext={noop}
      />
    )
    fireEvent.click(screen.getByText(/^Reset/).closest('button'))
    expect(onReset).toHaveBeenCalledOnce()
  })

  it('calls onToggleHint when hint button is clicked', () => {
    const onToggleHint = vi.fn()
    render(
      <ControlBar
        onCheck={noop}
        onReset={noop}
        onToggleHint={onToggleHint}
        showHint={false}
        showNext={false}
        onNext={noop}
      />
    )
    fireEvent.click(screen.getByText(/Show Hint/).closest('button'))
    expect(onToggleHint).toHaveBeenCalledOnce()
  })

  it('calls onNext when Next button is clicked', () => {
    const onNext = vi.fn()
    render(
      <ControlBar
        onCheck={noop}
        onReset={noop}
        onToggleHint={noop}
        showHint={false}
        showNext={true}
        onNext={onNext}
      />
    )
    fireEvent.click(screen.getByText(/Next challenge/).closest('button'))
    expect(onNext).toHaveBeenCalledOnce()
  })
})
