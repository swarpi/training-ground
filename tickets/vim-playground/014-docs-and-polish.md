# Ticket: Docs and Polish for Real Neovim Mode

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P1  
**Estimate:** S  
**Related:** ADR-0003

## Context

The real-nvim mode introduces host prerequisites (Neovim, Xcode CLT for node-pty) and a two-process dev workflow. Document them, update the project dashboard, and finish the rough edges found during end-to-end verification.

## Goal

A newcomer can clone the repo, follow the README, and get the real-vim playground running; the docs and dashboard reflect the new architecture.

## Acceptance Criteria

- [x] `README.md` documents prerequisites (`brew install neovim`, nvim ≥ 0.9, Xcode CLT), the `dev` / `dev:web` / `server` scripts, and the automatic CodeMirror fallback
- [x] `CLAUDE.md` notes the sidecar dev workflow in one line
- [x] `STATUS.md` semantic sections updated (current phase, active work, open tickets, session log)
- [x] Disconnect/session-ended overlay reads cleanly; nvim statusline colors tuned to the `--ed-*` palette
- [x] Full ADR-0003 manual verification checklist executed and passing (healthz, solve/check/reset flows, shortcut routing, resize, fallback swap, no orphaned nvim processes)
- [x] Tests pass
- [x] No lint errors
- [x] Documentation updated (if applicable)
- [x] **`/ticket-verifier` invoked and approved** — do NOT check this box manually. Only the ticket-verifier agent marks this criterion.

## Out of Scope

Register clearing on reset (only if macro challenges prove to need it — note the finding here if so), naming the nvim buffer to silence `:w` E32, e2e Playwright harness.

## Notes

Run the checklist from ADR-0003 / the implementation plan verbatim; record any deviations in this ticket before invoking the verifier.

## Verifier Feedback (2026-07-03)

First pass flagged a blocker: `server/nvim/init.lua` had `termguicolors = true` and a custom statusline but no highlight groups, so colors defaulted instead of matching `--ed-*`. Fixed in the follow-up: `init.lua:41-65` now sets `Normal`, `NormalNC`, `StatusLine`, `StatusLineNC`, `LineNr`, `CursorLineNr`, `CursorLine`, `Visual`, `MsgArea`, and `EndOfBuffer` via `nvim_set_hl`, using hex values that match `src/index.css`'s `--ed-bg`, `--ed-statusbar`, `--ed-text`, `--ed-dim`, `--ed-gutter`, `--ed-gutter-on`, and `--ed-row-active` tokens exactly, plus an accent-over-bg blend for `Visual` consistent with how `RealVimEditor.jsx:18` already handles xterm's selection color. Verified live in a browser screenshot per the implementer.

Also addressed: `RealVimEditor.test.jsx:248-251` adds a test asserting the "connecting to nvim" overlay renders before the session is ready.

Re-verified: full suite 155/155, lint clean. All acceptance criteria satisfied — approved.

## Implementation Plan

1. README + CLAUDE.md + STATUS.md updates.
2. Overlay/statusline polish.
3. Execute the manual checklist end-to-end.

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
