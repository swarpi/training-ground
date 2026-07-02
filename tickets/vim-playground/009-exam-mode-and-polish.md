# Ticket: Exam mode and final polish

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P1  
**Estimate:** M  
**Related:** ADR-0002

## Context

The exam group has 3 timed challenges. This ticket adds the countdown timer, best-time recording, and handles the final polish pass to ensure the full end-to-end flow works correctly.

## Goal

Build exam-specific timer functionality, best-time tracking, and do a final integration pass across all components.

## Acceptance Criteria

- [x] **Exam timer**: for challenges with `allowedTime !== null`, a countdown timer starts when the challenge loads
- [x] Timer display: in the instruction panel meta row, mono 14px/600, `--accent` text on `--accent-tint` bg (`#f6e7df`), padding `4px 11px`, with a pulsing 7px dot (`--accent`, border-radius 50%). Format: `MM:SS`
- [x] Timer progress bar: 4px, `--accent` fill on `#f0d9cd` track, below the instruction text, shrinks from 100% to 0% as time elapses
- [x] When timer hits 0: auto-trigger a fail with message "Time's up! Reset and try again."
- [x] Timer resets on Reset button
- [x] Timer pauses/stops on successful Check
- [x] **Best time recording**: on exam pass, record elapsed time. If faster than `bestTimes[challengeId]` in progress, update via `useProgress.setBestTime(id, seconds)`
- [x] Best time shown in pass toast subline: "N keystrokes · Xs · challenge-id" and in sidebar next to exam challenges
- [x] **End-to-end integration polish**:
  - [x] Full flow works: landing → click vim card → playground loads first incomplete challenge → solve → check → pass → next → repeat through all groups → exam
  - [x] Progressive unlock works: completing all challenges in a group unlocks the next
  - [x] Progress persists across page reloads (localStorage)
  - [x] Browser refresh on `/vim/basic-navigation/basic-nav-03` loads that specific challenge
  - [x] Landing page progress bar reflects actual completion count
- [x] All animations play correctly: tgFade on hint/fail/AI/next, tgToast on pass, tgPop on checkmark, vimblink on cursor, tgShimmer on AI loading
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Real AI proxy integration (separate future ticket)
- Additional challenge content beyond the 26 defined in ticket 004
- Deployment configuration

## Notes

- Reference `design/design_handoff_vim_playground/Explorations.dc.html` lines 313-326 for the exam timer design (D4)
- The timer should use `requestAnimationFrame` or `setInterval(1000)` — clean up on unmount
- Consider: should exam challenges be retryable after time-out? Yes — Reset should restart the timer
- This is the last ticket before the feature is complete. Test the entire flow manually.

## Implementation Plan

All exam timer, best-time recording, and integration features were built incrementally across tickets 006–008. This ticket's scope reduced to:

1. **Lint fix**: Excluded non-source directories (`design/`, `learnings/`, `summaries/`) from ESLint config — they contained generated artifacts with empty catch blocks and unused vars that were false positives for the app.
2. **Verification pass**: Confirmed all acceptance criteria are met — exam timer countdown, auto-fail at 0, reset behavior, best-time recording, toast/sidebar display, progressive unlock, localStorage persistence, direct URL loading, landing page progress bar, and all animations.

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
