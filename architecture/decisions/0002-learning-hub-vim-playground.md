# ADR-0002: Learning Hub — Vim Playground

**Status:** Accepted — Amended by ADR-0003 (editor choice and "no backend" scope)  
**Date:** 2026-06-13  
**Author:** Trung

## Context

We want to build a personal Learning Hub to sharpen software engineering skills across three areas: LeetCode-style coding challenges, System Design Interview prep (Alex Xu style), and Vim proficiency. The hub lives at the root of this project — a React 19 + Vite 8 SPA with React Router.

The first module to ship is the **Vim Playground**: an interactive, browser-based Vim trainer where the user solves progressively harder challenges without any local setup. CodeMirror 6 with `@replit/codemirror-vim` is already installed.

The other two modules (LeetCode, System Design) will appear on the landing page as greyed-out "coming soon" cards. The architecture must allow adding them later without restructuring.

Target audience: CS grad students and fresh graduates. Instruction style is visual-driven, concise, and technical — no fluff.

## Decision

### Hub structure

A landing page at `/` shows three module cards. Only the Vim card is active and links to `/vim`. The others show a "Coming soon" state.

Routes:

| Path | View |
|------|------|
| `/` | Landing — module cards |
| `/vim` | Vim Playground — challenge browser + editor |
| `/vim/:groupId/:challengeId` | Specific challenge |
| `/leetcode` | (future) |
| `/system-design` | (future) |

### Vim Playground architecture

**Editor.** CodeMirror 6 with `@replit/codemirror-vim` extension. The editor is configured in normal mode by default. Each challenge loads a `startBuffer` and sets the cursor to `startCursor`. The user edits using Vim commands.

**Challenge data model.** Challenges are static JS modules — no backend. Each challenge is an object:

```js
{
  id: "basic-nav-01",
  group: "basic-navigation",
  order: 1,
  title: "Move Down",
  brief: "Move the cursor to line 5 using the j key.",
  instruction: "Use `j` to move down one line at a time.",
  startBuffer: "line 1\nline 2\nline 3\nline 4\nline 5",
  startCursor: { line: 0, ch: 0 },
  expected: {
    buffer: null,       // null = buffer must not change
    cursor: { line: 4, ch: 0 },
  },
  hint: "Press j four times — or try 4j.",
  allowedTime: null,    // seconds, null = untimed
  difficulty: "basic",
}
```

Fields:
- `expected.buffer` — target buffer text. `null` means the buffer content is irrelevant (navigation-only challenges). Comparison is exact after normalizing trailing whitespace and line endings.
- `expected.cursor` — target cursor position. `null` means cursor position is irrelevant (editing-only challenges).
- `hint` — shown on demand, not by default.
- `allowedTime` — for exam challenges, optional time pressure.

**Challenge groups (v1 content).** Five groups, progressing from fundamentals to a capstone exam:

| # | Group | Challenges | Covers |
|---|-------|-----------|--------|
| 1 | Basic Navigation | 6 | h/j/k/l, w/b/e, 0/$, gg/G, f/t/F/T, line numbers |
| 2 | Basic Editing | 6 | i/a/o/O, x/X, dd/D, yy/p/P, u/Ctrl-r, J |
| 3 | Intermediate | 6 | Text objects (ci"/di(/da{), visual mode (v/V), search (/,n,N), marks, . (dot repeat) |
| 4 | Advanced | 5 | Macros (q), registers ("), substitution (:s), global command (:g), window-less workflows |
| 5 | Exam | 3 | Composite tasks combining multiple skill groups, timed |

Total: ~26 challenges for v1. Each group unlocks after the previous one is completed (all challenges pass).

**Verification (v1).** Deterministic buffer + cursor comparison:

1. User clicks "Check" (or runs `:check` in command mode).
2. Engine reads the current buffer text and cursor position from CodeMirror.
3. Compares against `expected.buffer` (normalized) and `expected.cursor`.
4. Result: pass / fail with a diff hint on failure ("Expected line 3 to be `X`, got `Y`").

This is fast, offline, and requires no backend.

**Verification (v2 — AI-assisted).** After deterministic checks, a second verification pass sends the buffer to Claude for nuanced feedback (e.g., "You solved it, but `ciw` would have been faster than `dwi`"). This uses the project's local AI proxy pattern:

- A lightweight Node proxy (`scripts/ai-proxy.ts`, ~100 lines) listens on `localhost:3456`
- The browser sends standard Anthropic `POST /v1/messages` requests to the proxy
- The proxy spawns `claude -p <prompt> --output-format text` using whatever auth the CLI already has (Max/Pro subscription or API key) — no API key needed in the browser
- The proxy wraps the CLI text output back into the Anthropic response shape

This means zero API key management in the frontend. The verification interface is designed so the AI verifier can be swapped in without changing the challenge schema — `verify.js` exports a `verify(challenge, editorState)` function that returns a result object; v1 runs deterministic checks, v2 adds an async AI feedback field.

**Progress persistence.** `localStorage` keyed by `vim-playground-progress`. Shape:

```js
{
  completedChallenges: ["basic-nav-01", "basic-nav-02", ...],
  currentGroup: "basic-navigation",
  currentChallenge: "basic-nav-03",
  bestTimes: { "exam-01": 45, ... },  // seconds, exam only
}
```

No backend, no auth. Data lives in the browser.

### Component architecture

```
App
├── LandingPage            — module cards grid
├── VimPlayground          — layout shell (sidebar + editor)
│   ├── ChallengeSidebar   — group list, challenge list, progress indicators
│   ├── ChallengeView      — instruction panel + editor + controls
│   │   ├── InstructionPanel   — brief, hints, allowed commands reference
│   │   ├── VimEditor          — CodeMirror instance with vim mode
│   │   └── ControlBar         — Check / Reset / Next / Show Hint
│   └── ResultOverlay      — pass/fail feedback
```

### File structure

```
src/
├── main.jsx
├── App.jsx                       — router setup
├── pages/
│   ├── LandingPage.jsx
│   └── vim/
│       ├── VimPlayground.jsx     — layout shell
│       ├── ChallengeView.jsx     — instruction + editor + controls
│       ├── VimEditor.jsx         — CodeMirror wrapper
│       ├── ChallengeSidebar.jsx
│       ├── ResultOverlay.jsx
│       ├── useProgress.js        — localStorage hook
│       ├── verify.js             — buffer/cursor comparison
│       └── challenges/
│           ├── index.js           — exports all groups
│           ├── basic-navigation.js
│           ├── basic-editing.js
│           ├── intermediate.js
│           ├── advanced.js
│           └── exam.js
├── components/                   — shared UI (if needed)
└── styles/                       — CSS
```

### Design

The UI design will be produced separately using the frontend-design skill. A detailed design prompt is provided below for that handoff. The app is a React SPA — not a standalone HTML artifact — so Folio conventions apply as inspiration (palette, typography feel) but the implementation uses React components and CSS modules, not inline styles.

## Consequences

### Positive

- Zero backend — ships as a static site, deployable anywhere (Vercel, Netlify, GitHub Pages)
- CodeMirror + vim extension is mature and well-maintained; handles most Vim commands faithfully
- Challenge data as JS modules means easy content authoring — no CMS, no database
- Progressive unlock keeps users from skipping fundamentals
- Verification interface is swappable — deterministic now, AI later
- Hub structure accommodates future modules without restructuring

### Negative

- `@replit/codemirror-vim` doesn't support every Vim feature (e.g., no real `:!` shell commands, limited macro support). Some advanced challenges may need careful scoping to stay within what the extension supports.
- localStorage progress doesn't sync across devices. Acceptable for a personal learning tool.
- No keystroke tracking means we can't enforce "use this specific command" — only verify the outcome. This is intentional: testing the result, not the method, mirrors real Vim usage.

### Neutral

- Challenge content is the long-tail effort. The architecture is straightforward; writing 26 good challenges with clear instructions is the real work.

## Alternatives Considered

### vim.wasm (full Vim in WebAssembly)

Running actual Vim compiled to WASM. Rejected because: large bundle (~2MB), harder to integrate with React state, harder to read cursor/buffer programmatically, and overkill for a training tool. CodeMirror's vim mode covers the commands needed for learning.

### Monaco Editor with Vim extension

VS Code's editor. Rejected because Monaco's vim extension is less mature than CodeMirror's `@replit/codemirror-vim`, and Monaco's bundle is significantly larger. CodeMirror is lighter and purpose-built for embedding.

### Backend-driven challenge engine

Store challenges in a database, verify on the server. Rejected because it adds deployment complexity for no benefit — challenges are static content, and deterministic verification doesn't need a server. AI verification (v2) can call an API from the client.

---

## Design Prompt (for frontend-design skill)

The following prompt should be passed to the `/frontend-design` skill to produce the visual design:

---

**Build the UI for a Vim Playground learning app.** This is a React 19 + Vite SPA. The app has two main views: a Landing Page and the Vim Playground.

### Landing Page (`/`)

A clean, minimal page with:
- A header: app name "Training Ground" with a subtle tagline like "Sharpen your engineering skills"
- Three module cards in a grid:
  - **Vim Playground** — active, clickable, with a terminal/vim icon. Brief description: "Master Vim motions and commands through interactive challenges."
  - **LeetCode Hub** — greyed out, "Coming soon" badge. Brief: "Solve algorithmic problems with guided explanations."
  - **System Design** — greyed out, "Coming soon" badge. Brief: "Learn system design interview patterns, Alex Xu style."
- Each card shows an icon, title, description, and a progress indicator (for the active one) or "Coming soon" tag.

### Vim Playground (`/vim`)

A split-panel layout optimized for focus:

**Left sidebar (~280px):**
- Challenge groups listed vertically: "Basic Navigation", "Basic Editing", "Intermediate", "Advanced", "Exam"
- Each group shows completion progress (e.g., "4/6" or a progress bar)
- Groups that haven't been unlocked yet are visually locked (dimmed + lock icon)
- Clicking a group expands to show individual challenges
- Active challenge is highlighted
- Completed challenges show a checkmark

**Main area (remaining width):**
- **Top section (~30% height):** Instruction panel
  - Challenge title (e.g., "Move Down")
  - Brief instruction (1-2 sentences, technical, concise)
  - A "Show Hint" button that reveals hint text
  - Difficulty badge (basic/intermediate/advanced/exam)
  - For exam challenges: a countdown timer

- **Bottom section (~70% height):** The Vim editor
  - Full CodeMirror editor with vim mode enabled
  - Dark terminal theme (dark background ~#1a1814, similar to Folio's code terminals)
  - A status bar at the bottom showing the vim mode (NORMAL/INSERT/VISUAL) and cursor position
  - Monospace font (JetBrains Mono)

- **Control bar** between instruction and editor:
  - "Check" button (primary action) — verifies the solution
  - "Reset" button — resets buffer to start state
  - "Next →" button — appears after passing, goes to next challenge
  - Keyboard shortcut hints next to buttons

**Result feedback:**
- On pass: a brief success overlay/toast (green accent, checkmark, "Correct!") that auto-dismisses
- On fail: inline feedback below the editor showing what's wrong ("Expected cursor at line 5, got line 3" or a text diff)

### Design direction

- **Color palette:** Use Folio's tokens as foundation — white background (#ffffff) for the landing page and instruction panel, dark terminal (#1a1814) for the editor. Terracotta accent (#b0512f) for primary actions and active states. Muted warm grays for secondary text.
- **Typography:** Public Sans for UI text, JetBrains Mono for code/editor/challenge IDs/metadata. Clean, no decorative fonts.
- **Visual feel:** Technical, focused, editorial. Think "well-designed developer documentation" — not gamified, not playful. Sharp corners, hairline separators, generous whitespace. No rounded cards or pill shapes. Status indicators use small colored dots (green for done, terracotta for in-progress, muted for locked).
- **Layout:** The vim playground should feel like an IDE — the editor is the star, instructions are compact. No unnecessary chrome.
- **Responsive:** Desktop-first (vim training needs a real keyboard). On smaller screens, the sidebar collapses to a hamburger. Below 768px, show a "best experienced on desktop" message.
- **Transitions:** Subtle — a slight fade when switching challenges, a brief scale-up on the success checkmark. No bouncy animations.

### Key components to design

1. `LandingPage` — module card grid
2. `VimPlayground` — split layout shell
3. `ChallengeSidebar` — group list with progress
4. `InstructionPanel` — challenge brief + hints
5. `VimEditor` — dark terminal editor (CodeMirror — just show the container styling, the editor itself is a library)
6. `ControlBar` — action buttons
7. `ResultOverlay` — pass/fail states

### Technical notes
- React Router handles navigation
- The VimEditor is a CodeMirror 6 instance — style the container, not the editor internals (CodeMirror has its own theming)
- Use CSS custom properties for the color tokens
- No component library — all custom components
- Mobile: landing page works, vim playground shows desktop-only message below 768px

---
