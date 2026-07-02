# Training Ground

A personal learning hub built as a React 19 + Vite SPA. The first module is the **Vim Playground**: an interactive trainer with 26 progressive challenges, verified deterministically against buffer content and cursor position.

## Editors: real Neovim with automatic fallback

The playground has two editor backends (ADR-0003):

- **Real Neovim** — a local sidecar (`server/`) spawns one `nvim` per session inside a PTY and streams it to an xterm.js terminal in the browser. Challenge verification reads authoritative state (buffer, cursor, mode) over Neovim's msgpack-RPC API. Every motion, register, macro, and `:command` behaves exactly like vim, because it is vim.
- **CodeMirror emulation** — the original `@replit/codemirror-vim` editor. Used automatically when the sidecar is unreachable (static builds, machines without nvim).

Selection happens at runtime via `GET /vim-sidecar/healthz` — no configuration needed.

## Prerequisites

- Node.js 22+
- For the real-Neovim editor (optional — the playground falls back without it):
  - Neovim 0.9+ — `brew install neovim`
  - Xcode Command Line Tools (for the `node-pty` native module) — `xcode-select --install`

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the web app and the nvim sidecar together |
| `npm run dev:web` | Start only the web app (playground uses the emulated editor) |
| `npm run server` | Start only the nvim sidecar (port 3457, loopback only) |
| `npm test` | Run all tests (embedded-nvim suites skip automatically when nvim is absent) |
| `npm run lint` | ESLint over app and server code |
| `npm run build` | Production build (static; always uses the emulated editor) |

## Project structure

See `CLAUDE.md` for the full workflow and directory map. Key entries: `architecture/decisions/` (ADRs), `tickets/` (work items), `server/` (nvim sidecar), `src/pages/vim/` (playground).
