# Ticket: Project scaffold and routing

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** S  
**Related:** ADR-0002

## Context

The codebase is a fresh Vite + React 19 scaffold with the default boilerplate. Before any feature work, we need the routing shell, design tokens, font imports, and file structure that every subsequent ticket builds on.

## Goal

Replace the default Vite boilerplate with the app shell: React Router, global CSS tokens from the design handoff, font imports, and placeholder route components.

## Acceptance Criteria

- [x] `src/App.jsx` sets up `BrowserRouter` with routes: `/` (LandingPage), `/vim` and `/vim/:groupId/:challengeId` (VimPlayground)
- [x] `src/main.jsx` renders `<App />` inside `<BrowserRouter>`
- [x] Global CSS (`src/index.css`) defines all design tokens from the handoff as CSS custom properties (all `--bg-*`, `--ink-*`, `--hair-*`, `--accent-*`, `--done-*`, `--ed-*`, `--fail-*` tokens — exact hex values from `design/design_handoff_vim_playground/README.md`)
- [x] Google Fonts link for Public Sans (400/500/600/700, italic 400) and JetBrains Mono (400/500/600) is added to `index.html`
- [x] Global CSS resets: `box-sizing: border-box`, `margin: 0`, `height: 100%` on html/body, `::selection` color `#f0d9cd`
- [x] Keyframe animations defined globally: `vimblink`, `tgFade`, `tgToast`, `tgPop`, `tgShimmer` — exact specs from the design handoff
- [x] File structure created per ADR-0002: `src/pages/LandingPage.jsx`, `src/pages/vim/VimPlayground.jsx` (both can be minimal placeholders)
- [x] Old boilerplate files removed (`App.css`, default assets except `public/` contents)
- [x] `npm run dev` starts without errors, routes resolve correctly
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Landing page UI (ticket 002)
- Vim playground layout and components (tickets 003+)
- Challenge data or editor integration

## Notes

- Reference `design/design_handoff_vim_playground/README.md` "Design Tokens" section for exact values
- Keep `public/` assets (icons.svg etc.) intact
- The app background is `var(--bg-app)` (`#f4f0e9`)

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
