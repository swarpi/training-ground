# Ticket: Playground Integration and Fallback

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** S  
**Related:** ADR-0003

## Context

Wire `VimEditorHost` into `VimPlayground.jsx` so challenges, exam mode, shortcuts, and keystroke counting work identically on the real and emulated editors. The handle's read methods are now async for the real editor, so `handleCheck` must await them (sync CodeMirror values await harmlessly — one code path).

## Goal

Every playground feature — check, reset, hint, keystroke count, exam timer, best times — works with both editors, with all existing tests green.

## Acceptance Criteria

- [x] `VimPlayground.jsx` renders `VimEditorHost` (not `VimEditor`) and passes `onKeystroke` incrementing the keystroke counter
- [x] `handleCheck` awaits `getBuffer()`/`getCursor()` (Promise.all) before calling `verify`; behavior with the CodeMirror fallback is unchanged
- [x] Focus guards for Ctrl+R and `?` use a shared `EDITOR_SELECTOR = '.cm-editor, .xterm'`; the document-level keystroke branch keeps `.cm-editor` only (real-editor counts arrive via `onKeystroke` — no double counting)
- [x] `VimPlayground.test.jsx` mock retargeted from `./VimEditor` to `./VimEditorHost`; async check interactions wrapped in `act` where needed; full test suite passes
- [x] Tests pass
- [x] No lint errors
- [x] Documentation updated (if applicable)
- [x] **`/ticket-verifier` invoked and approved** — do NOT check this box manually. Only the ticket-verifier agent marks this criterion.

## Out of Scope

New editor features, README/ADR updates (014).

## Notes

- Reset paths (Ctrl+R handler, ControlBar onReset) stay fire-and-forget — nothing reads editor state immediately after a reset.
- `VimEditor.test.jsx`, `verify.test.js`, `StatusBar.test.jsx` need zero changes.

## Implementation Plan

1. Swap import/render to `VimEditorHost`, add `onKeystroke` prop.
2. Make `handleCheck` async with `Promise.all`.
3. Introduce `EDITOR_SELECTOR` for the two focus guards.
4. Update `VimPlayground.test.jsx`; run the full suite.

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
