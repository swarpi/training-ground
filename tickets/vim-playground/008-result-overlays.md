# Ticket: Result overlays — pass toast, fail strip, AI coach panel

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P1  
**Estimate:** M  
**Related:** ADR-0002

## Context

Three result states render inside the editor region: a pass toast (top-centered, auto-dismissing), a fail strip (above the status bar), and an AI coach panel (above the status bar, after a pass). This ticket builds all three, matching the design handoff pixel-faithfully.

## Goal

Build the three result overlay/panel components and wire them to the verification state from ticket 007.

## Acceptance Criteria

- [x] **Pass toast** (`src/pages/vim/ResultOverlay.jsx` or similar): positioned `absolute`, top 18px, centered horizontally, z-index 30
- [x] Toast styling: white bg, `1px solid #cfe0c9`, `border-left: 3px solid var(--done)`, shadow `0 8px 28px rgba(31,27,22,0.16)`, padding `12px 18px`
- [x] Toast content: 24px green circle (border-radius 50%, `--done` bg) with white checkmark (animates with `tgPop 0.4s`) + "Correct!" (14px/700, `--done-text`) + subline with keystroke count and challenge ID (mono 11px, `--ink-3`)
- [x] Toast auto-dismisses after 2.8s via `tgToast` animation (fade in 0-12%, hold 12-88%, fade out 88-100%)
- [x] **Fail strip**: rendered above the status bar inside the editor region, `--fail-bg` bg, top `1px solid #4a2c1f`, `border-left: 3px solid var(--fail-border)`, padding `10px 18px`
- [x] Fail strip content: mono "NOT YET" label (`--fail-label`, 10px uppercase, letter-spacing 0.1em) + diff message (mono 12.5px, `--fail-text`, line-height 1.5). Fades in with `tgFade 0.2s`
- [x] Fail strip clears when user makes any edit in the editor or clicks Reset
- [x] **AI Coach panel** (v2 placeholder — renders after a deterministic pass): `--ed-ai` bg, top `1px solid --ed-hair`, padding `12px 18px`
- [x] AI Coach content: sparkle SVG (4-point star, 12x12, filled `--accent-on-dark`) + "AI COACH" label (mono 10px, `--accent-on-dark`, letter-spacing 0.08em) + tip text (mono 12.5px, `#c9bcab`, line-height 1.55, with inline code in `--accent-on-dark`)
- [x] AI Coach loading state: shimmer bar (13px height, 62% width, `tgShimmer 1.1s linear infinite` with gradient `#2a241d` → `#3a332a` → `#2a241d`, background-size 280px)
- [x] For v1: AI Coach shows a hardcoded tip from the challenge data's `ai` field (if present) after a 1.1s simulated delay. The real proxy call will be wired in a future ticket.
- [x] Focus hint hides when fail strip or AI panel is showing
- [x] All three states are mutually managed: fail clears on new check or edit; pass toast is independent (auto-dismiss); AI coach persists until challenge changes
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Real AI proxy integration (future ticket)
- Exam-specific timer/scoring UI (ticket 009)

## Notes

- Reference `design/design_handoff_vim_playground/Vim Playground.dc.html` lines 146-193 for exact markup of all three states
- Reference `design/design_handoff_vim_playground/README.md` "Result feedback" and "D1-D4" sections in Explorations
- The sparkle SVG path: `M6 0.5l1.3 3.2L10.5 5 7.3 6.3 6 9.5 4.7 6.3 1.5 5l3.2-1.3L6 0.5z`
- Keystroke count: increment a counter on every keypress in the editor (track in ChallengeView state), display in toast subline
- The AI coach tip text may contain backtick-delimited code — use the same inline code parser from ticket 005

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
