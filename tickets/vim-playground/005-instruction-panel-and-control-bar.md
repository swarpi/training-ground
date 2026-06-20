# Ticket: Instruction panel and control bar

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** M  
**Related:** ADR-0002

## Context

The main column of the Vim Playground has three stacked sections: instruction panel (top), control bar (middle), and editor (bottom). This ticket builds the first two. The editor comes in ticket 006.

## Goal

Build the instruction panel and control bar components, matching the design handoff pixel-faithfully. Wire them to the active challenge data.

## Acceptance Criteria

- [x] **Instruction panel** (`src/pages/vim/InstructionPanel.jsx`): `--bg-surface` bg, bottom hairline, padding `20px 30px 18px`
- [x] Meta row: difficulty badge (mono 10px/600, letter-spacing 0.1em, colored by tier — basic green `#3c7a44`/`#eaf2e6`, intermediate terracotta, advanced `--accent-dark`, exam `--accent-deep`/`#f0d9cd`) + challenge ID (mono 11px, `--ink-muted`) + right-aligned "01 / 06 · navigation" position label
- [x] Challenge title: `<h1>`, 23px/700, letter-spacing -0.015em
- [x] Brief paragraph: 14px, `--ink-3`, line-height 1.5, max-width 680px
- [x] Instruction line: 13.5px, `--ink-2`, line-height 1.6, with inline `<code>` chips (mono 0.92em, `--accent` text, `--accent-tint-2` bg, `1px solid #ece1d3`, padding `1px 5px`)
- [x] "KEYS" row: mono label + `<kbd>` key chips per challenge `keys` array (mono 11.5px, `--ink-2`, `--bg-app` bg, `1px solid #e0d8cc`, `border-bottom-width: 2px`, padding `2px 7px`)
- [x] **Hint box** (hidden by default): `--bg-tint` bg (`#fbf7f1`), `1px solid #ece3d6`, `border-left: 3px solid var(--accent)`, padding `11px 14px`, max-width 680px; mono "HINT" label in `--accent` + hint text. Fades in with `tgFade 0.22s`
- [x] **Exam timer** (only for exam challenges): displayed in meta row, mono 14px/600, `--accent` text on `--accent-tint` bg, with a pulsing dot and countdown. Timer bar below instructions (4px, `--accent` fill shrinking)
- [x] **Control bar** (`src/pages/vim/ControlBar.jsx`): `--bg-surface` bg, bottom hairline, padding `11px 30px`, flex row, gap 10px
- [x] "Check" button: `--accent` bg, white text, `9px 16px` padding, label + mono shortcut `⌘↵` at 0.7 opacity
- [x] "Reset" button: ghost style (white bg, `1px solid #ddd5c8`), label + mono `⌃R`
- [x] "Show Hint / Hide Hint" button: ghost style, toggles hint visibility, mono `?` shortcut
- [x] "Next challenge →" button: only visible after current challenge is complete; white bg, `1.5px solid var(--accent)`, `--accent` text, fades in with `tgFade 0.25s`
- [x] Inline code parser: a utility function that takes a string with backtick-delimited segments and returns React elements with `<code>` styling for the delimited parts
- [x] Panel renders the active challenge data (title, brief, instruction, keys, hint) from props or context
- [x] All typography, colors, spacing match the design handoff exactly
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- VimEditor component (ticket 006)
- Verification logic / Check button handler (ticket 007)
- Result overlays — toast, fail strip, AI coach (ticket 008)
- Keyboard shortcut bindings (⌘↵, ⌃R) — just show the labels for now

## Notes

- Reference `design/design_handoff_vim_playground/Vim Playground.dc.html` lines 91-133 for exact markup
- Reference `design/design_handoff_vim_playground/README.md` "Instruction panel" and "Control bar" sections
- The inline code renderer should handle the pattern: `` Use `j` to move down `` → "Use " + `<code>j</code>` + " to move down"
- Buttons have no border-radius (sharp corners per design system)
- The Check/Reset/Hint buttons will get their onClick handlers wired in ticket 007; for now they can be no-ops or accept handlers via props

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
