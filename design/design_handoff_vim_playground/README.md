# Handoff: Vim Playground (Training Ground)

## Overview
The **Vim Playground** is the first module of **Training Ground**, a personal learning hub. It is an interactive, browser-based Vim trainer: the user solves progressively harder challenges (navigation → editing → intermediate → advanced → a timed exam) entirely in the browser, with no local setup. This package documents the **UI design**. The system architecture (routes, data model, persistence, verification, component tree, file layout) is defined in **ADR-0002**, which this design implements — read them together.

## About the Design Files
The files in this bundle (`Vim Playground.dc.html`, `Explorations.dc.html`) are **design references authored in HTML** — interactive prototypes that show the intended look, behavior, and interaction model. **They are not production code to copy.** The `.dc.html` format wraps markup + a logic class in a small runtime (`support.js`); treat that runtime as scaffolding, not part of the deliverable.

Your task is to **recreate these designs in the target codebase** described in ADR-0002: a **React 19 + Vite 8 SPA** with React Router, CodeMirror 6 + `@replit/codemirror-vim`, custom components (no component library), and **CSS custom properties / CSS Modules** for styling. Port the *visual design and interaction model* documented here onto that stack — do not ship the HTML prototype.

> The prototype implements a hand-rolled mini-vim for the demo. In production, **CodeMirror 6 with `@replit/codemirror-vim` is the editor** — you do not reimplement motions. You style the editor *container* and read cursor/buffer/mode out of CodeMirror for the status bar and verification.

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, and interaction states are all specified below. Recreate the chrome (sidebar, instruction panel, control bar, status bar, overlays) pixel-faithfully using the codebase's patterns. The one exception is the editor text surface itself, which is owned by CodeMirror — match the container, gutter, and status bar, and let CodeMirror theme the buffer.

---

## Design Tokens

Define these as CSS custom properties (`:root`). Two surfaces: **light** (landing, instruction panel, sidebar) and **dark terminal** (editor).

### Color
```css
/* Light surfaces */
--bg-app:        #f4f0e9;  /* app canvas behind panels */
--bg-surface:    #ffffff;  /* sidebar, instruction panel, control bar */
--bg-surface-2:  #fdfcfa;  /* cards on the explorations canvas */
--bg-canvas:     #e9e4dc;  /* gray exploration/landing backdrop */
--bg-tint:       #fbf8f3;  /* active group row, hint background */
--bg-tint-2:     #f6ede7;  /* active challenge row */

/* Ink (text on light) */
--ink:           #1f1b16;  /* primary text */
--ink-2:         #3b352c;  /* body / instruction text */
--ink-3:         #6f665a;  /* secondary text */
--ink-4:         #8a8071;  /* tertiary / metadata */
--ink-muted:     #a59b8c;  /* mono captions, disabled */
--ink-faint:     #bcb3a4;  /* locked / placeholder */

/* Hairlines */
--hair:          #e7e1d8;  /* primary separators */
--hair-2:        #f0ebe2;  /* faint separators */
--hair-strong:   #ddd5c8;  /* card borders */

/* Accent (terracotta) */
--accent:        #b0512f;  /* primary actions, active state, in-progress */
--accent-dark:   #8a3f22;  /* advanced tier */
--accent-deep:   #7a2d1a;  /* exam tier */
--accent-on-dark:#d2693f;  /* terracotta on the dark editor (cursor, AI) */
--accent-tint:   #f6e7df;  /* terracotta tint bg */
--accent-tint-2: #f6efe6;  /* inline code bg */

/* Status */
--done:          #5f8f57;  /* completed (green) */
--done-bg:       #eaf2e6;
--done-text:     #2f5a2b;

/* Dark terminal (editor) */
--ed-bg:         #1a1814;  /* editor background */
--ed-row-active: #211d18;  /* current line highlight */
--ed-panel:      #221f1a;  /* focus-hint chip, B-rail */
--ed-statusbar:  #100e0b;  /* bottom status bar */
--ed-ai:         #15120e;  /* AI Coach panel bg */
--ed-hair:       #322d26;  /* dark separators */
--ed-text:       #e8e1d5;  /* buffer text */
--ed-dim:        #8b8275;  /* dim mono / mode label */
--ed-gutter:     #4f493f;  /* inactive line numbers */
--ed-gutter-on:  #9a9082;  /* active line number */
/* Fail strip */
--fail-bg:       #241a15;
--fail-border:   #c2502b;  /* left accent */
--fail-label:    #e0764f;
--fail-text:     #d8c9bb;
```

### Typography
- **UI font:** `'Public Sans', system-ui, sans-serif` (Google Fonts, weights 400/500/600/700; italic 400 available).
- **Mono font:** `'JetBrains Mono', monospace` (weights 400/500/600) — used for **all** code, challenge IDs, metadata, key chips, status bar, kickers/labels, counts, timers.
- No decorative fonts.

| Role | Family | Size | Weight | Notes |
|------|--------|------|--------|-------|
| Page title (landing/explorations) | Public Sans | 30px | 700 | letter-spacing -0.02em |
| Challenge title (h1) | Public Sans | 23px | 700 | letter-spacing -0.015em, line-height 1.15 |
| Section heading | Public Sans | 20px | 700 | letter-spacing -0.01em |
| Module card title | Public Sans | 17px | 700 | |
| Brief / body | Public Sans | 14px | 400 | line-height 1.5, color --ink-3, max-width ~680px |
| Instruction line | Public Sans | 13.5px | 400 | line-height 1.6, color --ink-2 |
| Button label | Public Sans | 13px | 600 (primary) / 500 (ghost) | |
| Sidebar group name | Public Sans | 13.5px | 600 | |
| Sidebar challenge title | Public Sans | 12.5px | 500 (600 if active) | |
| Mono kicker / label | JetBrains Mono | 10–11px | 400/600 | letter-spacing 0.1–0.16em, UPPERCASE, color --ink-muted |
| Challenge ID / metadata | JetBrains Mono | 11px | 400 | color --ink-muted |
| Editor buffer + gutter | JetBrains Mono | 14px | 400 | line-height 23px |
| Status bar | JetBrains Mono | 11.5px | 400 (600 mode) | |
| Key chip (`<kbd>`) | JetBrains Mono | 11.5px | 400 | see Components |
| Difficulty badge | JetBrains Mono | 10px | 600 | letter-spacing 0.1em |
| Exam timer | JetBrains Mono | 14px | 600 | |

### Spacing, shape, shadow
- **Sharp corners everywhere.** Border-radius is `0` for all panels, cards, buttons, badges, chips, key caps. The **only** rounded elements are status **dots** and the success **checkmark** (`border-radius: 50%`).
- Hairline separators are `1px solid var(--hair)` (or `--hair-2`/`--hair-strong`).
- Active states use a **3px left border** in `--accent` (challenge rows) or a `--fail-border` left border on the fail strip.
- Only one shadow in the system, on the pass toast: `0 8px 28px rgba(31,27,22,0.16)` (explorations uses `0 8px 24px rgba(31,27,22,0.12)`).
- Key chip (`kbd`): `1px solid #e0d8cc` with `border-bottom-width: 2px`, `background: var(--bg-app)`, padding `2px 7px` — a subtle keycap.
- Focus ring on the editor: `inset 0 0 0 2px rgba(210,105,63,0.55)`.
- Common paddings: header `0 22px` (54px tall); sidebar group row `13px 20px`; sidebar challenge row `8px 20px`; instruction panel `20px 30px 18px`; control bar `11px 30px`; editor lines `16px 0` with gutter width `54px` (text-align right, padding-right 16px); status bar height `28px`, padding `0 14px`.

---

## Screens / Views

### 1. Vim Playground — `/vim` (primary deliverable)
**Purpose:** The user reads a challenge brief, manipulates the buffer in the Vim editor, and checks their solution. A persistent shell across all challenges.

**Layout:** Full-viewport (`100vh`) vertical flex.
- **Top bar** — `flex: 0 0 54px`, `--bg-surface`, bottom hairline. Left cluster: a 22×22 dark square wordmark (the glyph `:` in mono, `--ink` bg, `--bg-app` text) + "Training Ground" (15px/600) + a `/` divider (`--ink-faint`) + "vim" (mono 12.5px, `--ink-3`). Right cluster: a 150×4px progress track (`#eee7dd` with `--accent` fill) + "N/26 solved" (mono 11.5px, `--ink-3`).
- **Body** — `flex: 1`, horizontal flex, `min-height: 0`.
  - **Left sidebar** — `flex: 0 0 284px`, `--bg-surface`, right hairline, vertical flex.
    - Header: `padding: 17px 20px 15px`, bottom hairline; mono kicker "CHALLENGE GROUPS".
    - Scroll list of **5 groups**, each a row separated by `--hair-2`:
      - Group header button: status dot (8px circle) + name (flex:1) + count "n/6" (mono 11px) + chevron (`▸`/`▾`). **Locked** groups: replace count/chevron with a small lock SVG + "LOCKED" (mono 9.5px, `--ink-faint`), set `opacity: 0.55`, `cursor: default`. Expanded group header bg `--bg-tint`.
      - Expanded group reveals its challenge rows (`padding: 2px 0 8px`): each row = status dot (7px) + zero-padded order "01" (mono 10px) + title + a green ✓ if done. **Active** row: `border-left: 3px solid var(--accent)`, bg `--bg-tint-2`, title `--ink`/600. Locked-but-empty group shows an italic "content in progress" line.
    - Dot colors: done `--done`; in-progress / active `--accent`; todo = transparent fill with `1.5px solid #cabfae` border; locked `#cfc6b8`.
  - **Main column** — `flex: 1`, vertical flex, `position: relative`.
    - **Instruction panel** (`flex: 0 0 auto`, `--bg-surface`, bottom hairline, `padding: 20px 30px 18px`):
      - Meta row: difficulty badge + challenge ID (mono, `--ink-muted`) + right-aligned "01 / 06 · navigation".
      - `<h1>` challenge title.
      - Brief paragraph (`--ink-3`, max-width 680px).
      - Instruction line with **inline `<code>` chips** (mono 0.9em, `--accent` text, `--accent-tint-2` bg, `1px solid #ece1d3`, padding `1px 5px`).
      - "KEYS" row: mono label + one `<kbd>` key chip per allowed command.
      - **Hint** (hidden until "Show Hint"): a box `--bg-tint` bg, `1px solid #ece3d6`, `border-left: 3px solid var(--accent)`, padding `11px 14px`, max-width 680px; mono "HINT" label + hint text. Fades in (`tgFade` 0.22s).
    - **Control bar** (`flex: 0 0 auto`, `--bg-surface`, bottom hairline, `padding: 11px 30px`, flex row, gap 10px):
      - **Check** — primary: `--accent` bg, white text, `9px 16px`, label + mono shortcut `⌘↵` at 0.7 opacity.
      - **Reset** — ghost: white bg, `1px solid #ddd5c8`, label + mono `⌃R`.
      - **Show Hint / Hide Hint** — ghost, toggles; mono `?`.
      - Spacer, then **Next challenge →** — appears only after a pass: white bg, `1.5px solid var(--accent)`, `--accent` text, fades in.
    - **Editor region** (`flex: 1`, `--ed-bg`, vertical flex, `position: relative`):
      - Focusable wrapper (`tabindex=0`, `outline: none`); when focused, apply the inset terracotta focus ring.
      - **Buffer area** (`flex: 1`, scroll, `padding: 16px 0`): each line = flex row, `min-height/line-height: 23px`, mono 14px. Gutter span 54px right-aligned (`--ed-gutter`, or `--ed-gutter-on` on the active line); content span `white-space: pre`, `--ed-text`. Active line bg `--ed-row-active`. **Block cursor** = a span with `--accent-on-dark` bg + `--ed-bg` text in NORMAL (blinks `vimblink` 1.05s when focused, dim 0.55 opacity when not); a `2px` left bar in `--accent-on-dark` in INSERT.
      - **Fail strip** (conditional, above status): `--fail-bg`, top `1px solid #4a2c1f`, `border-left: 3px solid var(--fail-border)`, padding `10px 18px`; mono "NOT YET" label (`--fail-label`) + diff message (`--fail-text`). Fades in.
      - **AI Coach panel** (conditional, after a pass): `--ed-ai` bg, top `1px solid --ed-hair`, padding `12px 18px`; a sparkle SVG + "AI COACH" label (`--accent-on-dark`) and the tip text (mono 12.5px, `#c9bcab`, with inline code chips in `--accent-on-dark`). While loading, show a shimmering bar (`tgShimmer` 1.1s) instead of text.
      - **Status bar** (`flex: 0 0 28px`, `--ed-statusbar`, top `1px solid --ed-hair`, `padding: 0 14px`, mono 11.5px): `-- NORMAL --` / `-- INSERT --` mode (NORMAL dim `--ed-dim`/600; INSERT `--ed-bg` text on `--accent-on-dark` chip, padding `2px 7px`) · filename `basic-nav-01.txt` (`#5b554c`) · centered pending command (`#7a7263`) · `utf-8` · `Ln X, Col Y` (`#9a9082`) · file position `Top`/`Bot`/`NN%`/`All` (`#5b554c`).
    - **Focus hint** (when editor unfocused and no AI/fail panel): a `--ed-panel` chip bottom-right, "click the editor, then use vim keys →", `pointer-events: none`.
    - **Pass toast** (on success, auto-dismisses ~2.8s via `tgToast`): centered top, white card, `border-left: 3px solid var(--done)`, the system shadow; a 24px green ✓ circle (pops with `tgPop` 0.4s) + "Correct!" (`--done-text`/700) + mono subline "N keystrokes · challenge-id".

### 2. Landing page — `/` (see Explorations A1, recommended)
**Purpose:** Hub home; pick a module. Vim is active, the other two are "coming soon".
**Layout:** Gray canvas (`--bg-canvas`), centered content. Header: dark-square wordmark + "Training Ground" (18px/700) + tagline "Sharpen your engineering skills, one rep at a time." (13.5px, `--ink-4`). Below, a **3-column grid** (`gap: 18px`) of module cards, each `min-height: 208px`, `padding: 24px`, sharp corners.
- **Vim card (active):** dark (`--ed-bg`) bg, `--ed-text`; a 40×40 `--accent` icon tile with mono `>_`; title "Vim Playground"; description "Master Vim motions and commands through interactive challenges."; a progress track (`#332d26` with `--accent-on-dark` fill) + "6/26".
- **LeetCode / System Design (locked):** `#f6f2ec` bg, `--ink-muted` text, `1px solid --hair`; a `#e3dccf` icon tile (mono `{ }` for LeetCode; three 7px gray squares for System Design); title in `--ink-4`; description; a "COMING SOON" mono tag (`--ink-faint`, letter-spacing 0.1em). Not clickable.

---

## Interactions & Behavior
- **Navigation:** React Router. `/` landing → click the Vim card → `/vim`. Sidebar challenge rows route to `/vim/:groupId/:challengeId` and swap the active challenge. Only unlocked groups respond to clicks; group headers expand/collapse (one open at a time in the prototype).
- **Editing:** the editor is a **CodeMirror 6** instance with `@replit/codemirror-vim`, configured to start in NORMAL mode. On challenge load, set the buffer to `startBuffer` and the cursor to `startCursor`. The status bar reflects CodeMirror's live vim mode + cursor position; the centered "pending command" mirrors vim's pending input where available.
- **Check (primary action / `:check`):** read current buffer text + cursor from CodeMirror → run `verify(challenge, editorState)` (see ADR). Pass → mark complete, fire the toast, reveal Next, run the async AI pass. Fail → render the inline diff strip with a specific message ("Cursor is at line X, col Y — expected line A, col B." or "Line N should be "…", got "…".").
- **AI Coach (v2):** after a deterministic pass, POST the buffer to the local Claude proxy (`localhost:3456`, per ADR) for a nuance tip. Show a shimmer placeholder while awaiting, then the returned tip. Non-blocking; the challenge is already marked complete.
- **Hint:** "Show Hint" toggles the hint box (fade in/out). Hidden by default.
- **Reset:** restores `startBuffer` + `startCursor`, clears fail/mode/pending.
- **Next:** advances to the next challenge by `order` within the group; only present after the active challenge is complete.
- **Progressive unlock:** a group unlocks when every challenge in the previous group is complete; locked groups are dimmed + show the lock affordance and do not expand.

### Transitions (keep subtle — no bounce except the success pop)
| Name | Use | Spec |
|------|-----|------|
| `tgFade` | hint box, AI panel, fail strip, Next button | 0.2–0.25s ease, translateY(6px)→0 + opacity |
| `tgToast` | pass toast | 2.8s ease forwards; in 0→12%, hold to 88%, out to 100% |
| `tgPop` | success checkmark | 0.4s ease; scale 0.4 → 1.12 → 1 |
| `tgShimmer` | AI loading bar | 1.1s linear infinite; background-position sweep |
| `vimblink` | block cursor when focused | 1.05s steps(1) infinite; opacity 1 → 0.15 |

## State Management
Per ADR-0002 (`useProgress.js` hook over `localStorage`, key `vim-playground-progress`):
```js
{ completedChallenges: string[], currentGroup: string, currentChallenge: string, bestTimes: { [examId]: seconds } }
```
Per-view UI state: active challenge id, expanded group, editor buffer/cursor/mode (owned by CodeMirror), `showHint`, `failMessage`, `toast` visibility, `aiState: 'idle' | 'loading' | 'done'` + `aiText`, and (exam only) a countdown timer + keystroke count for best-time recording.

## Responsive
**Desktop-first / desktop-only** for `/vim` (vim needs a real keyboard). Below 768px, show a "best experienced on desktop" message instead of the playground. The landing page works on mobile. No other breakpoints designed.

## Assets
- **Fonts:** Public Sans + JetBrains Mono via Google Fonts.
- **Icons:** all inline SVG / typographic, no icon library. (1) sidebar **lock** — small padlock SVG (rounded-rect body + arc shackle) in `#cfc6b8`; (2) **AI Coach sparkle** — 4-point star path filled `--accent-on-dark`; (3) module-card glyphs — mono `>_`, `{ }`, and three small squares; (4) chevrons `▸`/`▾`, arrow `→`, checkmark `✓`, status **dots** as CSS circles. No raster assets. Recreate with the codebase's icon system if one exists, otherwise keep inline SVG.
- No user-supplied imagery.

## Files
- `Vim Playground.dc.html` — the interactive hero prototype (playground shell, playable editor demo, all result states).
- `Explorations.dc.html` — design variations: landing cards (3-card grid / editorial index / terminal hero), playground layout (sidebar+stacked / editor-left rail / zen), instruction panel (key chips / reference card / single-line), feedback states (pass / fail / AI Coach / timed exam). Use to pick directions; **A1** and **B1** are the recommended/shipped choices.
- `support.js` — the prototype runtime only; **not** part of the deliverable.
- Open the `.dc.html` files in a browser to interact with them.
