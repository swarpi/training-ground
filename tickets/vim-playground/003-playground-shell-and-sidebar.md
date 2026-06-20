# Ticket: Playground shell and sidebar

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** M  
**Related:** ADR-0002

## Context

The Vim Playground (`/vim`) needs its persistent layout shell: a top bar, a left sidebar with challenge groups, and a main column. This ticket builds the shell and sidebar — the main column content (instruction panel, editor, controls) comes in later tickets.

## Goal

Build the full-viewport playground shell with top bar and interactive sidebar, matching the design handoff pixel-faithfully.

## Acceptance Criteria

- [x] Full-viewport layout (`100vh`), vertical flex: top bar (54px) + body (flex:1 horizontal)
- [x] **Top bar:** `--bg-surface` bg, bottom hairline; left cluster: 22x22 dark square wordmark (`:` glyph) + "Training Ground" (15px/600) + `/` divider (`--ink-faint`) + "vim" (mono 12.5px, `--ink-3`). Right cluster: 150x4px progress track (`#eee7dd` with `--accent` fill) + "N/26 solved" (mono 11.5px, `--ink-3`)
- [x] **Sidebar:** `flex: 0 0 284px`, `--bg-surface` bg, right hairline; header with mono kicker "CHALLENGE GROUPS" (10.5px, letter-spacing 0.16em, `--ink-muted`, uppercase)
- [x] Sidebar lists 5 groups: Basic Navigation, Basic Editing, Intermediate, Advanced, Exam
- [x] Each group header row: status dot (8px circle) + name (13.5px/600) + count "n/6" (mono 11px) + chevron. Separated by `--hair-2` borders
- [x] **Locked groups:** replace count/chevron with lock SVG + "LOCKED" (mono 9.5px, `--ink-faint`), `opacity: 0.55`, `cursor: default`, not clickable
- [x] **Expanded group:** header bg `--bg-tint`; reveals challenge rows with status dot (7px) + zero-padded order "01" (mono 10px) + title + green checkmark if done
- [x] **Active challenge row:** `border-left: 3px solid var(--accent)`, bg `--bg-tint-2`, title `--ink`/600
- [x] **Dot colors:** done = `--done`; active = `--accent`; todo = transparent with `1.5px solid #cabfae` border; locked = `#cfc6b8`
- [x] Only one group expanded at a time; clicking a group header toggles expand/collapse
- [x] Locked groups do not expand on click
- [x] Clicking a challenge row updates the active challenge (navigates to `/vim/:groupId/:challengeId`)
- [x] Sidebar scrolls independently (`overflow: auto`) with styled scrollbar (`--tg-scroll` from design)
- [x] **Main column** placeholder: `flex: 1`, `--ed-bg` background (editor region will be built in tickets 005-006)
- [x] Progress data comes from `useProgress` hook (ticket 004) or hardcoded defaults
- [x] Below 768px viewport width, show a "Best experienced on desktop" message instead of the playground
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Instruction panel (ticket 005)
- Control bar (ticket 005)
- VimEditor component (ticket 006)
- Status bar, fail strip, AI coach, toast (tickets 006-008)

## Notes

- Reference `design/design_handoff_vim_playground/Vim Playground.dc.html` lines 29-87 for the exact shell + sidebar markup
- Reference `design/design_handoff_vim_playground/README.md` "Vim Playground" section for all spacing/sizing specs
- Lock SVG: `<svg width="9" height="11" viewBox="0 0 9 11" ...>` — see the prototype for the exact path
- Custom scrollbar: `.tg-scroll::-webkit-scrollbar` width 10px, thumb `#dcd4c8`

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
