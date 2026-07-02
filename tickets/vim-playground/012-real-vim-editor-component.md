# Ticket: RealVimEditor Terminal Component

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** M  
**Related:** ADR-0003

## Context

The browser side of ADR-0003: an xterm.js terminal component that connects to the sidecar WebSocket, renders the live nvim TUI, and implements the same imperative-handle contract as `VimEditor.jsx` (`getBuffer/getCursor/getMode/resetToChallenge/focus`) so the playground can use either editor interchangeably. Also a thin host component that picks the editor at runtime via the health endpoint.

## Goal

`RealVimEditor` renders a working nvim terminal with the VimEditor handle contract (async where needed), and `VimEditorHost` selects real vs fallback automatically.

## Acceptance Criteria

- [x] `src/pages/vim/RealVimEditor.jsx` opens `ws(s)://<host>/vim-sidecar/term` (binary = PTY bytes → `term.write`; text = JSON control), sends `resize` + challenge `reset` after `ready`, and exposes the handle: async `getBuffer/getCursor/getMode` (deduped shared in-flight `getState` — concurrent calls produce ONE request), `resetToChallenge`, `focus`
- [x] StrictMode-safe lifecycle: each mount owns its socket+terminal; unmount closes the socket and disposes the terminal; connect-during-unmount race guarded; repeated remounts leak no sessions
- [x] Shortcut routing: Cmd/Ctrl+Enter is excluded from xterm (bubbles to the document listener → Check fires); Ctrl+R and `?` reach nvim (redo / backward search); keystrokes counted via `term.onKey` (printable + Escape/Backspace/Enter) reported through an `onKeystroke` prop; `onActivity` fires on terminal input
- [x] Container resize refits the terminal and sends a `resize` frame; disconnect/`exit` shows a session-ended overlay; unfocused state shows the click-to-focus hint like VimEditor
- [x] No React StatusBar — nvim's own statusline + showcmd covers it; styling reuses the `--ed-*` tokens
- [x] `src/pages/vim/VimEditorHost.jsx` probes `/vim-sidecar/healthz` (1 s timeout): 200 → RealVimEditor, otherwise → VimEditor fallback; `checking` renders an editor-sized placeholder; forwardRef passthrough
- [x] `RealVimEditor.test.jsx` (mocked xterm + fake WebSocket) covers: connect URL, resize+reset after ready, request dedupe, teardown, key-handler decisions; `VimEditorHost.test.jsx` covers up/down/timeout selection
- [x] Tests pass
- [x] No lint errors
- [x] Documentation updated (if applicable)
- [x] **`/ticket-verifier` invoked and approved** — do NOT check this box manually. Only the ticket-verifier agent marks this criterion.

## Out of Scope

Any change to `VimEditor.jsx` (stays untouched as fallback) or `VimPlayground.jsx` (ticket 013).

## Notes

- Add frontend deps `@xterm/xterm` + `@xterm/addon-fit` (maintained scoped packages); import `@xterm/xterm/css/xterm.css`.
- Keyboard input travels as binary frames (preserve the text-frame = JSON invariant).
- Pending requests: `Map(id → {resolve, reject, timer})` with a 5 s timeout.
- jsdom cannot render xterm — tests mock the module and assert protocol behavior.

## Implementation Plan

1. `RealVimEditor.jsx` + `RealVimEditor.module.css`: terminal/WS lifecycle, control protocol client, handle, key handling.
2. `VimEditorHost.jsx` with `useSidecarHealth()`.
3. Component tests with mocked xterm/WebSocket.

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
