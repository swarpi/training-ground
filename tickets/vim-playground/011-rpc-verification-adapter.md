# Ticket: RPC Verification Adapter

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** S  
**Related:** ADR-0003

## Context

Challenge verification keeps the ADR-0002 contract — `verify(challenge, { buffer, cursor: {line, ch} })` with 0-based character coordinates — but the state now comes from Neovim over msgpack-RPC. Neovim reports the cursor as 1-based row and 0-based **byte** column, and modes as short codes (`n`, `i`, `v`, `V`, …). This ticket writes the pure adapter layer that maps between the two worlds.

## Goal

`server/rpc.js` exposes tested `getState(nvim)` and `resetToChallenge(nvim, {lines, cursor})` functions that preserve the existing verify.js contract exactly.

## Acceptance Criteria

- [x] `mapMode(short)` maps nvim mode codes: `i*`/`R*` → `insert`; first char in `v V <C-v> s S` → `visual`; everything else (`n`, `no`, `niI`, `c`, `t`, …) → `normal` (documented in JSDoc)
- [x] `byteColToCharCol` / `charColToByteCol` convert correctly for ASCII, Latin-1 supplement (é), CJK, and emoji, including empty lines and columns at/past EOL
- [x] `getState(nvim)` returns `{ buffer, cursor: {line, ch}, mode }` — buffer as `\n`-joined lines, cursor 0-based line + character column — in a single consistent snapshot
- [x] `resetToChallenge(nvim, {lines, cursor})` forces normal mode (`<C-\><C-n>`, covering insert/visual/operator-pending/cmdline), replaces the buffer, clears undo history (post-reset `u` is a no-op), sets the cursor, and clears search highlight/register
- [x] `server/rpc.unit.test.js` covers the mode table and column conversions with no nvim dependency
- [x] `server/rpc.nvim.test.js` runs against a real embedded nvim (`--embed`), covering reset→getState round trip, insert-mode detection, multibyte cursor conversion, and undo clearing — guarded with `describe.skipIf` so `npm test` stays green without nvim
- [x] Tests pass
- [x] No lint errors
- [x] Documentation updated (if applicable)
- [x] **`/ticket-verifier` invoked and approved** — do NOT check this box manually. Only the ticket-verifier agent marks this criterion.

## Out of Scope

Session/PTY management (010), any frontend code.

## Notes

- Both test files need `// @vitest-environment node` (project default is jsdom; vitest 4 has no environmentMatchGlobs).
- Mocking `nvim.request` would test nothing — the RPC mapping is the entire risk. Real embedded nvim is the point of the second suite.
- `ch` counts UTF-16 units, matching CodeMirror semantics; all 26 current challenges are ASCII.

## Implementation Plan

1. Pure helpers: `mapMode`, `byteColToCharCol`, `charColToByteCol`.
2. `getState` / `resetToChallenge` over the `neovim` client API.
3. Unit tests, then embedded-nvim tests.

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
