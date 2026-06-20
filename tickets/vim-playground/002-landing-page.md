# Ticket: Landing page

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** M  
**Related:** ADR-0002

## Context

The landing page (`/`) is the hub entry point. It shows three module cards: Vim (active), LeetCode and System Design (locked/coming soon). The design follows exploration **A1 — Three-card grid** from the design handoff.

## Goal

Build the landing page matching the A1 design pixel-faithfully: header with wordmark, tagline, and a 3-column card grid.

## Acceptance Criteria

- [x] Page renders at `/` with gray canvas background (`var(--bg-canvas)`, `#e9e4dc`)
- [x] Header section: 24x24 dark square wordmark (`:` glyph in JetBrains Mono, `--ink` bg, `--bg-app` text) + "Training Ground" (18px/700) + tagline "Sharpen your engineering skills, one rep at a time." (13.5px, `--ink-4`)
- [x] 3-column grid (`gap: 18px`) of module cards, each `min-height: 208px`, `padding: 24px`, sharp corners (no border-radius)
- [x] **Vim card (active):** dark background (`--ed-bg`), `--ed-text` color; 40x40 terracotta icon tile with mono `>_`; title "Vim Playground"; description text; progress bar (`#332d26` track, `--accent-on-dark` fill) + count label. Entire card is clickable, navigates to `/vim`
- [x] **LeetCode card (locked):** `#f6f2ec` bg, `--ink-muted` text, `1px solid --hair` border; `#e3dccf` icon tile with mono `{ }`; title in `--ink-4`; description; "COMING SOON" mono tag (`--ink-faint`, letter-spacing 0.1em). Not clickable
- [x] **System Design card (locked):** same locked styling; icon tile with three 7x7 gray squares; "COMING SOON" tag. Not clickable
- [x] Vim card progress reads from `localStorage` via the `useProgress` hook (or hardcoded 0/26 if hook isn't built yet — ticket 004 will wire it)
- [x] Page is centered with max-width, generous padding
- [x] Responsive: landing page works on mobile (cards stack vertically below a reasonable breakpoint)
- [x] All typography matches the handoff: sizes, weights, letter-spacing, colors
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Progress hook implementation (ticket 004)
- Vim playground views
- Mobile "desktop only" message (that's for the /vim route)

## Notes

- Reference `design/design_handoff_vim_playground/Explorations.dc.html` lines 37-78 for the exact A1 markup and styles
- Reference `design/design_handoff_vim_playground/README.md` "Landing page" section for specs
- All icons are inline SVG or typographic — no icon library
- The Vim card should use `<Link to="/vim">` from React Router

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
