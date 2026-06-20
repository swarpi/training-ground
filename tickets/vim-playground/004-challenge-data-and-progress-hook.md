# Ticket: Challenge data and progress hook

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** M  
**Related:** ADR-0002

## Context

Challenges are static JS modules. The progress hook persists completion state in localStorage. Both are needed before the editor and verification can work.

## Goal

Create all 26 challenge definitions across 5 groups and the `useProgress` hook that tracks completed challenges, current position, and best times.

## Acceptance Criteria

- [x] Challenge files created in `src/pages/vim/challenges/`: `basic-navigation.js`, `basic-editing.js`, `intermediate.js`, `advanced.js`, `exam.js`, and `index.js` barrel export
- [x] Each challenge object follows the ADR-0002 schema: `id`, `group`, `order`, `title`, `brief`, `instruction`, `startBuffer`, `startCursor`, `expected` (`buffer` and/or `cursor`), `hint`, `keys` (array of allowed command references for the key chips), `allowedTime` (null or seconds for exam), `difficulty`
- [x] **Basic Navigation** (6 challenges): h/j/k/l, gg/G, 0/$, w/b/e, f/t, chain motions — use the exact challenge content from the prototype (`Vim Playground.dc.html` lines 208-251) for basic-navigation
- [x] **Basic Editing** (6 challenges): i/a/o/O, x/X, dd/D, yy/p/P, u/Ctrl-r, cw/ce, J — each with a meaningful buffer and clear expected result
- [x] **Intermediate** (6 challenges): text objects (ci"/di(, da{), visual mode (v/V), search (/,n,N), dot repeat (.), marks (m/'), combined text object + motion
- [x] **Advanced** (5 challenges): macros (q), registers ("), substitution (:s), global command (:g), combined advanced workflow
- [x] **Exam** (3 challenges): composite multi-skill tasks, each with `allowedTime` set (e.g., 120, 180, 300 seconds)
- [x] `index.js` exports `GROUPS` array (id, name, total, level) and `CHALLENGES_BY_GROUP` map, plus a `getChallengeById(id)` helper
- [x] `useProgress` hook in `src/pages/vim/useProgress.js`:
  - Reads/writes `localStorage` key `vim-playground-progress`
  - Returns `{ completedChallenges, currentGroup, currentChallenge, bestTimes, markComplete(id), setBestTime(id, seconds), resetProgress(), isGroupUnlocked(groupIndex) }`
  - `isGroupUnlocked(idx)`: group 0 always unlocked; group N unlocked when all challenges in group N-1 are complete
  - Handles missing/corrupt localStorage gracefully (returns defaults)
- [x] Challenge `instruction` fields use backtick-delimited code references (e.g., `` Use `j` to move down ``) for inline code rendering
- [x] All challenges have thoughtful, realistic buffer content (code snippets, prose, config files — not lorem ipsum)
- [x] No lint errors
- [x] **`/ticket-verifier` invoked and approved**

## Out of Scope

- Verification logic (ticket 007)
- AI coach integration
- Editor rendering of challenges

## Notes

- The 6 basic-navigation challenges are already defined in the prototype — reuse that content exactly
- For editing/intermediate/advanced challenges, the `expected.buffer` must be the exact result after the intended edit. Carefully construct these.
- Challenges that test commands not supported by `@replit/codemirror-vim` should be avoided — check the extension's docs for supported features
- `@replit/codemirror-vim` supports: all basic motions, text objects, visual mode, search, dot repeat, marks, basic macros, registers, `:s` substitution. It does NOT support: `:g` (global command), complex macro edge cases. Scope advanced challenges accordingly.

## Implementation Plan

_To be filled in before starting work._

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
