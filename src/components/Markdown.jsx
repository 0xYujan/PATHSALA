import { mediaUrl } from '../lib/api'
import { Go } from './Go'

// `code`, ![picture](address), [link](address), **bold** and *italic*
const PARTS = /(`[^`]+`|!\[[^\]]*\]\([^)\s]+\)|\[[^\]]+\]\([^)]+\)|\*\*.+?\*\*|\*[^*\s](?:[^*]*[^*\s])?\*)/g

export function Inline({ text }) {
  return (text || '').split(PARTS).map((part, i) => {
    if (i % 2 === 0) return part
    if (part[0] === '`') return <code key={i}>{part.slice(1, -1)}</code>
    if (part[0] === '!') {
      const [, alt, src] = part.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
      return /^(\/media\/|https:\/\/)/.test(src) ? <img key={i} src={mediaUrl(src)} alt={alt} loading="lazy" /> : alt
    }
    if (part[0] === '[') {
      const [, label, to] = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      return <Go key={i} to={to} className={`link ${to.startsWith('tel:') ? 'whitespace-nowrap' : 'break-words'}`}>{label}</Go>
    }
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    return <em key={i}>{part.slice(1, -1)}</em>
  })
}

// Text with empty lines between paragraphs.
export function Paragraphs({ text, className = 'mt-4' }) {
  return (text || '').split(/\n{2,}/).filter((p) => p.trim()).map((p, i) => <p key={i} className={className}><Inline text={p} /></p>)
}

// The part of Markdown that articles use. Headings start at h2, because the title is the h1.
export default function Markdown({ text }) {
  const blocks = text.split(/(```[\s\S]*?```)/g).flatMap((chunk) =>
    chunk.startsWith('```') ? [chunk] : chunk.replace(/^#{2,4} .*$/gm, '\n$&\n\n').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean))

  return blocks.map((block, i) => {
    if (block.startsWith('```')) return <pre key={i} tabIndex={0}><code>{block.replace(/^```\w*\n|\n?```$/g, '')}</code></pre>
    if (block.startsWith('#### ')) return <h3 key={i}><Inline text={block.slice(5)} /></h3>
    if (/^###? /.test(block)) return <h2 key={i}><Inline text={block.replace(/^#+ /, '')} /></h2>
    const lines = block.split('\n')
    const list = (mark) => lines.map((l, n) => <li key={n}><Inline text={l.replace(mark, '')} /></li>)
    if (lines.every((l) => /^[-*] /.test(l))) return <ul key={i}>{list(/^[-*] /)}</ul>
    if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{list(/^\d+\. /)}</ol>
    if (lines.every((l) => /^> ?/.test(l))) return <blockquote key={i}><Inline text={lines.map((l) => l.replace(/^> ?/, '')).join(' ')} /></blockquote>
    return <p key={i}><Inline text={block} /></p>
  })
}
