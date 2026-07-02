import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import VimEditorHost from './VimEditorHost'

vi.mock('./RealVimEditor', () => ({
  default: () => <div data-testid="real-editor" />,
}))

vi.mock('./VimEditor', () => ({
  default: () => <div data-testid="fallback-editor" />,
}))

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('VimEditorHost', () => {
  it('renders the real editor when the sidecar is healthy', async () => {
    fetch.mockResolvedValue({ ok: true })
    render(<VimEditorHost />)
    expect(await screen.findByTestId('real-editor')).toBeInTheDocument()
  })

  it('falls back to the emulated editor on healthz 503', async () => {
    fetch.mockResolvedValue({ ok: false })
    render(<VimEditorHost />)
    expect(await screen.findByTestId('fallback-editor')).toBeInTheDocument()
  })

  it('falls back to the emulated editor when the sidecar is unreachable', async () => {
    fetch.mockRejectedValue(new Error('connection refused'))
    render(<VimEditorHost />)
    expect(await screen.findByTestId('fallback-editor')).toBeInTheDocument()
  })

  it('probes the sidecar health endpoint exactly once', async () => {
    fetch.mockResolvedValue({ ok: true })
    render(<VimEditorHost />)
    await waitFor(() => expect(screen.getByTestId('real-editor')).toBeInTheDocument())
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith('/vim-sidecar/healthz', expect.anything())
  })
})
