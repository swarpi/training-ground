# Project Status

## Current Phase

Verify / Learn — real-Neovim editor feature (ADR-0003) implemented and E2E-verified; tickets passing through verifier sign-off.

## Active Work

The Vim Playground now runs real Neovim: a local sidecar (`server/`, port 3457) spawns one nvim per session in a PTY, streamed to an xterm.js terminal, with challenge verification over msgpack-RPC. The CodeMirror emulation remains as automatic fallback when the sidecar is down. 155 unit tests pass; browser E2E verified solve/check/reset/fallback flows and the palette-matched nvim statusline.

## Open Tickets

| Ticket | Status |
|--------|--------|
| 010-nvim-sidecar-bridge | Done (verified) |
| 011-rpc-verification-adapter | Done (verified) |
| 012-real-vim-editor-component | Done (verified) |
| 013-playground-integration-and-fallback | Done (verified) |
| 014-docs-and-polish | Done (verified) |

## Risks & Blockers

- node-pty prebuilds ship without the execute bit on `spawn-helper` (npm strips it); a `postinstall` chmod guards this. If real-vim mode breaks after a clean install, check that first.
- Real-nvim mode requires Neovim ≥ 0.9 installed locally; absence degrades gracefully to the emulated editor.

## Session Log

- 2026-07-02 — Implemented ADR-0003: real Neovim sidecar (server/), RealVimEditor + VimEditorHost components, playground integration with async verification, full test + browser E2E pass. Fixed node-pty spawn-helper permissions and macOS unix-socket path-length issues along the way.
- 2026-07-03 — Verifier passes: tickets 010-013 approved (010 after adding a healthz integration test). Tuned the nvim statusline/gutter to the --ed-* palette and added the connecting-overlay test for 014 re-verification.
