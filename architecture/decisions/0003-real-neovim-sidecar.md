# ADR-0003: Real Neovim Sidecar for the Vim Playground

**Status:** Accepted
**Date:** 2026-07-02
**Author:** Trung
**Amends:** ADR-0002 (editor choice and "no backend" scope; challenge schema, verification contract, progress persistence, and hub structure remain as decided)

## Context

ADR-0002 chose CodeMirror 6 + `@replit/codemirror-vim` so the playground could ship as a static site with zero backend. That decision holds for deployability, but the emulation gap is now the limiting factor: `@replit/codemirror-vim` is a JavaScript re-implementation of Vim's keybindings, not Vim. It lacks a real ex command engine, has limited macro and register support, and diverges from Vim in undo grouping and edge-case motions. For a tool whose purpose is building genuine Vim proficiency, training against an approximation teaches approximations.

The playground is used locally. That removes the constraint that forced the emulation choice: a local helper process is acceptable, as long as the static build keeps working when the helper is absent.

Requirements:

- The editor must be actual Vim — every motion, register, macro, and `:command` behaving exactly as in a terminal.
- Challenge verification must keep the existing contract: `verify(challenge, { buffer, cursor: { line, ch } })` with 0-based character coordinates. All 26 challenges and `verify.js` stay unchanged.
- The static build (showcase site, any machine without the sidecar) must keep working via the existing CodeMirror editor.
- No orphaned processes: every spawned editor instance must die with its browser session.

## Decision

Run **real Neovim in a PTY on a local Node sidecar**, streamed to an **xterm.js** terminal in the browser, with challenge verification over Neovim's msgpack-RPC API. The CodeMirror editor remains as an automatic fallback selected at runtime by a health check.

### Topology

```
Browser (React)                          Node sidecar (server/, 127.0.0.1:3457)
┌────────────────────────┐   WebSocket   ┌──────────────────────────────┐
│ RealVimEditor (xterm)  │◄─────────────►│ session.js: per-connection   │
│  binary frames = PTY   │ /vim-sidecar/ │  node-pty ── spawns ── nvim  │
│  text frames = JSON    │     term      │  --listen <unix socket>      │
│  control (resize/state)│               │  neovim RPC client ──────►   │
└────────────────────────┘               └──────────────────────────────┘
        │ GET /vim-sidecar/healthz → 200 = real vim, 503/unreachable = fallback
```

Why Neovim rather than Vim: verification needs a programmatic view of buffer, cursor, and mode. Neovim exposes this through a first-class msgpack-RPC API (`nvim_buf_get_lines`, `nvim_win_get_cursor`, `nvim_get_mode`); Vim's `clientserver` is weaker and unreliable in terminal builds. Neovim's editing semantics are Vim's.

Why `--listen`, not `--embed`: the instance the user sees must be the instance we query. `--embed` repurposes stdin/stdout as the RPC channel, leaving no TUI to stream. So the TUI runs on the PTY and RPC rides a side-channel unix socket into the same process. (`--embed` is used in server tests, where no TUI is needed.)

Why one nvim per WebSocket connection: session lifetime equals connection lifetime, which makes cleanup trivial — on close, detach RPC, SIGTERM the PTY (SIGKILL after 2 s), remove the socket file. A refresh or React StrictMode remount simply produces a fresh session.

### Wire protocol

One WebSocket carries both channels, distinguished by the protocol's native frame typing:

- **Binary frames** — raw PTY bytes, both directions (nvim's screen output; the user's keystrokes).
- **Text frames** — JSON control messages: `{type:'resize'}`, `{type:'request', id, method:'getState'|'reset', params}` from the client; `{type:'ready'}`, `{type:'response', id, ok, result|error}`, `{type:'exit', code}` from the server.

A single connection guarantees the control channel and the terminal address the same nvim process; separate HTTP endpoints would need session correlation for no benefit. `getState` returns `{ buffer, cursor, mode }` in one round trip so verification sees a consistent snapshot. The server converts nvim's 1-based row / 0-based byte column cursor to the 0-based line / character coordinates `verify.js` expects.

Port 3457, loopback only. ADR-0002 reserved 3456 for the future `ai-proxy`; this sidecar follows that established local-helper pattern in `server/` (a long-running service with its own tests, distinct from one-off `scripts/`).

### Controlled nvim config

The sidecar spawns `nvim -u server/nvim/init.lua --noplugin -i NONE -n` — user dotfiles and plugins never load, so challenges behave identically on any machine. The config enables `number`, `showcmd` (replacing the React status bar's pending-keys display), a minimal statusline, and disables swap/undo/backup files and the mouse. The React `StatusBar` is not rendered for the real editor; nvim draws its own.

### Fallback

`VimEditorHost` probes `/vim-sidecar/healthz` on mount: 200 mounts `RealVimEditor`, anything else mounts the existing CodeMirror `VimEditor`. The sidecar itself degrades the same way — if `nvim` is not installed it keeps serving but returns 503, and logs the install command. Static builds have no proxy, the probe fails, and the playground works exactly as it did under ADR-0002. This preserves ADR-0002's deployability consequence.

## Consequences

### Positive

- Training happens against genuine Vim — macros, registers, ex commands, dot-repeat, all exact.
- Verification becomes more robust than the emulation: RPC reads authoritative state instead of an emulator's bookkeeping.
- The CodeMirror path is untouched; the feature is purely additive and separable (deleting `VimEditorHost` and the `server/` directory restores ADR-0002's world).

### Negative

- Local prerequisites: `brew install neovim` and a native `node-pty` build (Xcode CLT). Both are dev-only; failure costs the real-vim mode, not the playground.
- Two editors mean two behavior profiles. Challenge verification is outcome-based, so both pass the same solutions, but keystroke counts and edge-case behavior may differ between modes.
- The dev workflow becomes two processes (`vite` + sidecar), managed by `concurrently` under a single `npm run dev`.

### Neutral

- Keystroke counting moves inside the terminal component for the real editor (xterm stops key events from reaching the document listener). Counts remain approximate, as they were.

## Alternatives Considered

### vim.wasm (real Vim in WebAssembly, client-only)

Genuine Vim without a backend. Rejected: the project is effectively unmaintained (Vim ~8.2, last activity 2020), requires SharedArrayBuffer (COOP/COEP headers), and reading cursor/mode for verification is awkward through its limited JS API. The sidecar is strictly better when a local process is acceptable — and it is, per the local-use constraint.

### Improve the emulation

Extend `@replit/codemirror-vim` coverage. Rejected: the gap is structural — an emulator tracks its own model of Vim rather than running Vim. Every improvement chases a moving target the sidecar gets for free.

### ttyd / gotty-style generic terminal bridge

An off-the-shelf web terminal to a shell running nvim. Rejected: no RPC side-channel for verification, no per-challenge reset control, and an extra binary dependency for less capability than ~200 lines of `node-pty` + `ws`.
