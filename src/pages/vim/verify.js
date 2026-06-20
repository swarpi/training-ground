function norm(s) {
  return (s || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(l => l.replace(/[ \t]+$/, ''))
    .join('\n')
    .replace(/\n+$/, '')
}

export function verify(challenge, editorState) {
  const exp = challenge.expected
  const bufOK = exp.buffer === null || norm(editorState.buffer) === norm(exp.buffer)
  const curOK = exp.cursor === null || (
    editorState.cursor.line === exp.cursor.line &&
    editorState.cursor.ch === exp.cursor.ch
  )

  if (bufOK && curOK) return { pass: true }

  let message
  if (!bufOK) {
    const actual = norm(editorState.buffer).split('\n')
    const expected = norm(exp.buffer).split('\n')
    let di = 0
    while (di < expected.length && actual[di] === expected[di]) di++
    message = `Line ${di + 1} should be “${expected[di] || ''}”, got “${actual[di] || ''}”.`
  } else {
    const cur = editorState.cursor
    message = `Cursor is at line ${cur.line + 1}, col ${cur.ch + 1} — expected line ${exp.cursor.line + 1}, col ${exp.cursor.ch + 1}.`
  }

  return { pass: false, message }
}
