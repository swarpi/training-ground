# Ticket: Verification engine and interaction wiring

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** M  
**Related:** ADR-0002

## Context

With the editor, challenges, and UI components in place, this ticket wires everything together: the Check button verifies the solution, Reset reloads the buffer, Next advances, and keyboard shortcuts work. This is the ticket that makes the playground actually playable.

## Goal

Build the deterministic verification engine and wire all user interactions: Check, Reset, Hint toggle, Next, challenge navigation, and keyboard shortcuts.

## Acceptance Criteria

- [x] **`verify.js`** (`src/pages/vim/verify.js`): exports `verify(challenge, editorState)` where `editorState = { buffer: string, cursor: { line, ch } }`
- [x] Verification logic: compare `editorState.buffer` against `challenge.expected.buffer` (if not null) after normalizing trailing whitespace per line and trailing newlines. Compare `editorState.cursor` against `challenge.expected.cursor` (if not null) — exact line and ch match
- [x] Returns `{ pass: true }` or `{ pass: false, message: string }` with a specific diff message:
  - Cursor mismatch: `"Cursor is at line X, col Y — expected line A, col B."`
  - Buffer mismatch: `"Line N should be "expected", got "actual"."` (first differing line)
- [x] **Check button** (`⌘↵`): reads buffer + cursor from VimEditor, runs `verify()`, triggers pass flow (mark complete, show toast, show Next) or fail flow (show fail strip)
- [x] **Reset button** (`⌃R`): calls `VimEditor.resetToChallenge()`, clears fail message, resets keystroke count
- [x] **Show Hint / Hide Hint** (`?`): toggles hint box visibility
- [x] **Next challenge →**: navigates to next challenge by order within the group; if last in group and next group is unlocked, navigates to first challenge of next group
- [x] **Keyboard shortcuts** work when editor is focused: `⌘+Enter` (or `Ctrl+Enter`) → Check, `Ctrl+R` → Reset (prevented from conflicting with vim's Ctrl-R redo — only fire from a custom keybinding, not during vim command input)
- [x] Sidebar challenge clicks navigate correctly and reload the editor
- [x] On pass: `useProgress.markComplete(challengeId)` is called; sidebar updates to show checkmark; progress bar in top bar updates; group unlock state recalculates
- [x] Challenge state (active challenge, hint visibility, fail message) resets when navigating to a new challenge
- [x] URL reflects current challenge: `/vim/basic-navigation/basic-nav-01`
- [x] Browser back/forward navigates between challenges correctly
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Result overlays rendering (ticket 008 — this ticket triggers them via state, 008 renders them)
- AI coach verification (v2)
- Exam timer logic (ticket 009)

## Notes

- Reference `design/design_handoff_vim_playground/Vim Playground.dc.html` lines 450-483 for the verification logic in the prototype
- The `verify()` function should be pure (no side effects) — it takes data in, returns a result
- Keyboard shortcut for Check: intercept at the ChallengeView level, not inside CodeMirror's keymap, to avoid conflicts with vim bindings
- Be careful with `Ctrl+R`: in vim it's "redo". The Reset shortcut should only trigger from the control bar's context or use a different modifier

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
