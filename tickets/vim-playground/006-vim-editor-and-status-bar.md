# Ticket: Vim editor and status bar

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** L  
**Related:** ADR-0002

## Context

The editor is the core of the Vim Playground — a CodeMirror 6 instance with `@replit/codemirror-vim` that takes over the bottom ~70% of the main column. This ticket integrates the real editor library, styles its container to match the design, and builds the status bar.

## Goal

Build the `VimEditor` component wrapping CodeMirror 6 with vim mode, styled to match the dark terminal design. Build the status bar showing vim mode, filename, cursor position, and file percentage.

## Acceptance Criteria

- [x] **VimEditor** (`src/pages/vim/VimEditor.jsx`): wraps a CodeMirror 6 `EditorView` instance
- [x] CodeMirror configured with: `@replit/codemirror-vim` extension (vim mode), dark theme matching `--ed-*` tokens, JetBrains Mono 14px, line-height 23px
- [x] Editor starts in NORMAL mode for every challenge
- [x] On challenge load: editor content set to `startBuffer`, cursor set to `startCursor`
- [x] Editor container: `flex: 1`, `--ed-bg` background, focusable; when focused, inset terracotta focus ring (`inset 0 0 0 2px rgba(210,105,63,0.55)`)
- [x] CodeMirror theme customizations: gutter width ~54px, gutter text right-aligned, gutter colors (`--ed-gutter` inactive, `--ed-gutter-on` active line), active line background `--ed-row-active`, selection color, cursor color `--accent-on-dark`
- [x] Block cursor in NORMAL mode with `--accent-on-dark` background, blink animation (`vimblink 1.05s`) when focused, dim (`opacity: 0.55`) when not focused
- [x] Bar cursor (2px left border) in INSERT mode, `--accent-on-dark` color
- [x] **Status bar** (`src/pages/vim/StatusBar.jsx` or inline): `flex: 0 0 28px`, `--ed-statusbar` bg, top hairline, padding `0 14px`, mono 11.5px
- [x] Status bar content: mode label (`-- NORMAL --` dim `--ed-dim`/600 or `-- INSERT --` on `--accent-on-dark` chip with padding), filename `{challengeId}.txt` (`#5b554c`), centered pending command (`#7a7263`), `utf-8` label, `Ln X, Col Y` (`#9a9082`), file position `Top`/`Bot`/`NN%`/`All` (`#5b554c`)
- [x] Mode, cursor position, and pending command in status bar update in real-time as user types
- [x] **Focus hint** (when editor unfocused and no fail/AI panel): positioned bottom-right, `--ed-panel` bg, `1px solid --ed-hair`, "click the editor, then use vim keys →" in mono 11px `--ed-dim`, `pointer-events: none`, `tgFade 0.3s`
- [x] Component exposes imperative methods or a ref for: `getBuffer()` (current text), `getCursor()` (line, ch), `getMode()` (NORMAL/INSERT/VISUAL), `resetToChallenge(challenge)` (reload buffer + cursor)
- [x] Custom scrollbar styling for editor: `.tg-ed::-webkit-scrollbar` width 10px, thumb `#322d26`
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Verification logic (ticket 007)
- Fail strip, AI coach panel, pass toast (ticket 008) — these sit between the editor and status bar but are built separately
- Keyboard shortcuts for Check/Reset (ticket 007)

## Notes

- Reference `design/design_handoff_vim_playground/Vim Playground.dc.html` lines 135-183 for the editor region markup (the prototype uses a hand-rolled vim — we use CodeMirror)
- Reference `design/design_handoff_vim_playground/README.md` "Editor region" section
- `@replit/codemirror-vim` exposes a `Vim` object and vim state via the `getCM` compatibility layer. Use it to read mode and pending command
- CodeMirror's own `oneDark` theme is close but needs overrides — create a custom theme using `EditorView.theme()` and `syntaxHighlighting()`
- The prototype's block cursor blinks via CSS animation on a `<span>`. CodeMirror handles its own cursor rendering — use the `.cm-cursor` CSS class to style it
- To detect vim mode changes, use the vim extension's mode change callback or poll the vim state
- Buffer text padding: `16px 0` vertical (the 54px gutter handles horizontal)

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
