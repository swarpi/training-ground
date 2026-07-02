# Ticket: Neovim Sidecar Bridge

**Feature:** vim-playground  
**Status:** Done  
**Priority:** P0  
**Estimate:** M  
**Related:** ADR-0003, ADR-0002

## Context

ADR-0003 replaces the emulated editor with real Neovim streamed from a local sidecar. This ticket builds the sidecar itself: an HTTP + WebSocket server on `127.0.0.1:3457` that spawns one `nvim` per connection inside a PTY and bridges raw bytes to the browser.

## Goal

`npm run server` starts a sidecar whose health endpoint reports nvim availability and whose WebSocket endpoint serves a live nvim TUI per connection, with no orphaned processes after disconnect.

## Acceptance Criteria

- [x] `server/index.js` serves `GET /vim-sidecar/healthz` → 200 `{ok:true,nvim:<version>}` when nvim is installed, 503 (with a `brew install neovim` log hint) when it is not — the server never crashes on missing nvim
- [x] WebSocket at `/vim-sidecar/term` spawns `nvim -u server/nvim/init.lua --noplugin -i NONE -n --listen <unique unix socket>` in a node-pty PTY per connection; binary frames carry PTY bytes both directions; text frames carry JSON control (`ready`, `resize`, `request`/`response`, `exit`) per ADR-0003
- [x] On WS close/error the session is fully disposed: RPC detached, PTY killed (SIGTERM, SIGKILL after 2 s), socket file removed — dispose is safe even if the connection closes before the nvim socket appears (StrictMode double-connect)
- [x] `server/nvim/init.lua` provides the controlled config: number, showcmd, ruler, minimal statusline, no swap/undo/backup files, mouse disabled, filetype/syntax off
- [x] `package.json`: `dev` runs vite + sidecar via concurrently; `dev:web` and `server` scripts exist; `vite.config.js` proxies `/vim-sidecar` (with `ws: true`) to 3457
- [x] `eslint.config.js` has a `server/**` block with node globals; lint passes on server code
- [x] Tests pass
- [x] No lint errors
- [x] Documentation updated (if applicable)
- [x] **`/ticket-verifier` invoked and approved** — do NOT check this box manually. Only the ticket-verifier agent marks this criterion.

## Out of Scope

RPC state/reset methods (ticket 011 provides `rpc.js`; the request dispatcher here just routes to it), the frontend terminal (012), playground integration (013).

## Notes

- Port 3456 is reserved by ADR-0002 for the future ai-proxy — this sidecar uses 3457 (`VIM_SIDECAR_PORT` overrides).
- Bind 127.0.0.1 only.
- Poll for the nvim unix socket file (50 ms interval, 5 s timeout) before attaching the `neovim` RPC client; send `{type:'ready'}` only after attach.
- PTY lifecycle is covered by the manual checklist, not unit tests (node-pty under vitest is flaky).

## Implementation Plan

1. Add deps: `node-pty`, `ws`, `neovim`; devDep `concurrently`.
2. `server/session.js` — createSession(ws): spawn PTY nvim with `--listen`, poll socket, attach RPC, wire frame routing, dispose on close.
3. `server/index.js` — nvim version probe, healthz, WebSocketServer, port/env handling.
4. `server/nvim/init.lua` — controlled config.
5. Wire scripts, vite proxy, eslint block.

## Post-Implementation

> The last acceptance criterion (`/ticket-verifier` invoked and approved) is a hard gate. When implementation is complete and all other checks pass, invoke `/ticket-verifier` with this ticket. The ticket-verifier — not you — checks that box. A ticket is not Done until the ticket-verifier approves it.
