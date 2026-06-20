export default function parseInlineCode(text, codeClassName) {
  if (!text) return null
  const parts = text.split(/(`[^`]+`)/)
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className={codeClassName}>
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}
