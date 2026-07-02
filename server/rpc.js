/**
 * Adapter between Neovim's msgpack-RPC state and the playground's
 * verification contract: verify(challenge, { buffer, cursor: { line, ch } })
 * with 0-based line and character-column coordinates (see src/pages/vim/verify.js).
 *
 * Neovim reports the cursor as [1-based row, 0-based BYTE column] and modes
 * as short codes ('n', 'i', 'v', 'V', ctrl-V, 'no', 'niI', ...).
 */

/**
 * Map an nvim mode short code (from nvim_get_mode) to the playground's
 * three-mode model. Insert and replace variants -> 'insert'; charwise,
 * linewise, blockwise visual and select variants -> 'visual'; everything
 * else (normal, operator-pending, command-line, terminal) -> 'normal',
 * matching how the CodeMirror adapter degrades.
 */
export function mapMode(short) {
  if (!short) return 'normal'
  const c = short[0]
  if (c === 'i' || c === 'R') return 'insert'
  if (c === 'v' || c === 'V' || c === '\x16' || c === 's' || c === 'S' || c === '\x13') return 'visual'
  return 'normal'
}

/** Convert a 0-based byte offset in a line to a character (UTF-16 unit) column. */
export function byteColToCharCol(lineText, byteCol) {
  if (byteCol <= 0) return 0
  const bytes = Buffer.from(lineText, 'utf8')
  return bytes.toString('utf8', 0, Math.min(byteCol, bytes.length)).length
}

/** Convert a character (UTF-16 unit) column to a 0-based byte offset in a line. */
export function charColToByteCol(lineText, ch) {
  if (ch <= 0) return 0
  return Buffer.byteLength(lineText.slice(0, ch), 'utf8')
}

/**
 * Read buffer text, cursor, and mode in one consistent snapshot.
 * Returns { buffer, cursor: { line, ch }, mode }.
 */
export async function getState(nvim) {
  const [lines, [row, byteCol], { mode }] = await Promise.all([
    nvim.request('nvim_buf_get_lines', [0, 0, -1, false]),
    nvim.request('nvim_win_get_cursor', [0]),
    nvim.request('nvim_get_mode', []),
  ])
  return {
    buffer: lines.join('\n'),
    cursor: { line: row - 1, ch: byteColToCharCol(lines[row - 1] ?? '', byteCol) },
    mode: mapMode(mode),
  }
}

/**
 * Reach normal mode from anywhere. `<C-\><C-n>` works from insert, visual,
 * operator-pending, and command-line modes — plain `<Esc>` does not cover
 * command-line.
 */
export async function forceNormalMode(nvim) {
  if ((await nvim.request('nvim_get_mode', [])).mode.startsWith('n')) return
  await nvim.input('<C-\\><C-n>')
  for (let i = 0; i < 100; i++) {
    if ((await nvim.request('nvim_get_mode', [])).mode.startsWith('n')) return
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
  throw new Error('nvim did not return to normal mode')
}

/**
 * Load a challenge into the current buffer: force normal mode, replace the
 * content without recording undo history (so `u` cannot resurrect the
 * previous attempt), place the cursor, and clear search state.
 */
export async function resetToChallenge(nvim, { lines, cursor }) {
  // Queue the escape with nvim_input and poll until normal mode is observed.
  // (nvim_feedkeys with the 'x' flag would be synchronous, but calling it while
  // in insert mode wedges nvim's input loop — subsequent keys are never
  // processed.) The buffer edits below must run in normal mode.
  await forceNormalMode(nvim)
  await nvim.request('nvim_command', ['setlocal undolevels=-1'])
  await nvim.request('nvim_buf_set_lines', [0, 0, -1, false, lines])
  await nvim.request('nvim_command', ['setlocal undolevels=1000'])
  const line = Math.max(0, Math.min(cursor?.line ?? 0, lines.length - 1))
  const ch = cursor?.ch ?? 0
  await nvim.request('nvim_win_set_cursor', [0, [line + 1, charColToByteCol(lines[line] ?? '', ch)]])
  await nvim.request('nvim_command', ['nohlsearch'])
  await nvim.request('nvim_command', ["let @/ = ''"])
  return null
}
