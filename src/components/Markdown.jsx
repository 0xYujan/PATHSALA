// Renders the small part of Markdown that the articles use:
// paragraphs, ### headings, lists, **bold** and fenced code.
const inline = (text) =>
  text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))

export default function Markdown({ text }) {
  const blocks = text.split(/(```[\s\S]*?```)/g).flatMap((chunk) =>
    chunk.startsWith('```') ? [chunk] : chunk.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean))

  return blocks.map((block, i) => {
    if (block.startsWith('```')) return <pre key={i} tabIndex={0}><code>{block.replace(/^```\w*\n|\n?```$/g, '')}</code></pre>
    if (block.startsWith('### ')) return <h2 key={i}>{inline(block.slice(4))}</h2>
    const lines = block.split('\n')
    if (lines.every((l) => l.startsWith('- '))) return <ul key={i}>{lines.map((l) => <li key={l}>{inline(l.slice(2))}</li>)}</ul>
    if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l) => <li key={l}>{inline(l.replace(/^\d+\. /, ''))}</li>)}</ol>
    return <p key={i}>{inline(block)}</p>
  })
}
