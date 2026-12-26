import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Bold, ChevronDown, Heading2, Image as ImageIcon, Link as LinkIcon, List, Plus, Trash2 } from 'lucide-react'
import Markdown from '../components/Markdown'
import { mediaUrl } from '../lib/api'
import { FilePicker } from './Files'
import { Labeled } from './parts'

// Draws the form for a list of fields from Backend/app/content/schema.py.
// `errors` maps paths such as "steps.0.title" to messages.
// `fix(path)` takes a message away once someone changes that field.
export default function Fields({ fields, value, onChange, errors, fix, path = '', choices }) {
  return (
    <div className="grid grid-cols-1 gap-5">
      {fields.map((f) => (
        <Field
          key={f.key}
          field={f}
          value={value?.[f.key]}
          onChange={(v) => { fix(`${path}${f.key}`); onChange({ ...value, [f.key]: v }) }}
          errors={errors}
          fix={fix}
          path={`${path}${f.key}`}
          choices={choices}
        />
      ))}
    </div>
  )
}

// Words in braces, such as {phone}, are replaced on the website (see src/lib/content.jsx).
const filledIn = (value) => {
  const found = typeof value === 'string' ? [...new Set(value.match(/\{(name|phone|email|address|replyTime)\}/g))] : []
  return found.length ? `${found.join(' and ')} ${found.length > 1 ? 'come' : 'comes'} from Settings, Company details.` : null
}

export const emptyValue = (f) => {
  if (f.type === 'rows' || f.type === 'strings' || f.type === 'refs') return []
  if (f.type === 'bool') return false
  if (f.type === 'button' || f.type === 'image' || f.type === 'file') return null
  if (f.type === 'select') return f.options[0].value
  return ''
}
export const emptyRow = (fields) => Object.fromEntries(fields.map((f) => [f.key, emptyValue(f)]))

function Field(props) {
  const { field: f, value, onChange, errors, path, choices } = props
  const id = useId()
  const error = errors[path]
  const hint = [f.hint, filledIn(value)].filter(Boolean).join(' ')
  const own = {
    id,
    className: 'field',
    value: value ?? '',
    onChange: (e) => onChange(e.target.value),
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  }
  const wrap = (input) => <Labeled id={id} label={f.label} hint={hint} optional={f.optional} error={error}>{input}</Labeled>
  const group = (content) => (
    <fieldset className="min-w-0" data-error={error ? '' : undefined}>
      <legend className="mb-1 font-medium text-ink">{f.label}{f.optional && <span className="font-normal text-body"> (optional)</span>}</legend>
      {f.hint && <p className="hint mb-2">{f.hint}</p>}
      {content}
      {error && <p className="mt-1.5 font-medium text-[#a32018]">{error}</p>}
    </fieldset>
  )

  switch (f.type) {
    case 'text': return wrap(<input {...own} type="text" />)
    case 'email': return wrap(<input {...own} type="email" />)
    case 'nepali': return wrap(<input {...own} type="text" lang="ne" className="field !font-[family-name:var(--font-nepali)] text-lg" />)
    case 'textarea': return wrap(<textarea {...own} rows={Math.min(12, Math.max(2, Math.ceil((value || '').length / 85) + (value || '').split('\n').length - 1))} />)
    case 'date': return wrap(<input {...own} type="date" className="field max-w-52" />)
    case 'link': return wrap(<input {...own} type="text" list="known-links" placeholder="/page or https://" />)
    case 'select':
    case 'ref': {
      const options = f.type === 'select' ? f.options : (choices.refs[f.collection] || [])
      return wrap(
        <select {...own} className="field max-w-md">
          {!options.some((o) => o.value === value) && <option value="">Choose one</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}{o.published === false ? ' (hidden)' : ''}</option>)}
        </select>,
      )
    }
    case 'bool': return (
      <label className="flex min-h-11 items-center gap-3 font-medium text-ink">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-accent" />{f.label}
      </label>
    )
    case 'color': return wrap(
      <span className="flex max-w-64 gap-2">
        <input type="color" aria-label={`${f.label}: pick`} value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} className="h-11 w-16 shrink-0 cursor-pointer rounded-md border border-line bg-white p-1" />
        <input {...own} type="text" />
      </span>,
    )
    case 'refs': return group(
      <div className="grid gap-1">
        {(choices.refs[f.collection] || []).map((o) => (
          <label key={o.value} className="flex items-start gap-3 py-1">
            <input type="checkbox" checked={(value || []).includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...(value || []), o.value] : value.filter((v) => v !== o.value))} className="mt-0.5 h-5 w-5 shrink-0 accent-accent" />
            {o.label}{o.published === false ? ' (hidden)' : ''}
          </label>
        ))}
      </div>,
    )
    case 'button': {
      const part = (key, label, extra) => (
        <Labeled id={`${id}-${key}`} label={label} error={errors[`${path}.${key}`]}>
          <input id={`${id}-${key}`} type="text" className="field" value={value?.[key] || ''} aria-invalid={errors[`${path}.${key}`] ? 'true' : undefined} onChange={(e) => onChange({ label: '', to: '', ...value, [key]: e.target.value })} {...extra} />
        </Labeled>
      )
      return group(<div className="grid gap-3 sm:grid-cols-2">{part('label', 'Text')}{part('to', 'Goes to', { list: 'known-links', placeholder: '/page or https://' })}</div>)
    }
    case 'image':
    case 'file': return group(<MediaField field={f} value={value} onChange={onChange} altError={errors[`${path}.alt`]} />)
    case 'strings': return group(<Strings items={value || []} onChange={onChange} label={f.label} />)
    case 'rows': return group(<Rows {...props} items={value || []} />)
    case 'markdown': return <MarkdownField wrap={wrap} own={own} value={value || ''} onChange={onChange} />
    default: return null
  }
}

// ── Lists inside a form ──────────────────────────────────────
const moved = (list, from, to) => {
  const next = [...list]
  next.splice(to, 0, next.splice(from, 1)[0])
  return next
}

function Move({ i, last, onMove, onRemove, name }) {
  return (
    <span className="flex shrink-0">
      <button type="button" className="icon-btn" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => onMove(i, i - 1)}><ArrowUp size={18} /></button>
      <button type="button" className="icon-btn" aria-label={`Move ${name} down`} disabled={i === last} onClick={() => onMove(i, i + 1)}><ArrowDown size={18} /></button>
      <button type="button" className="icon-btn" aria-label={`Remove ${name}`} onClick={() => onRemove(i)}><Trash2 size={18} /></button>
    </span>
  )
}

function Strings({ items, onChange, label }) {
  const box = useRef(null)
  const next = useRef(null)
  const add = (at) => {
    next.current = at
    onChange([...items.slice(0, at), '', ...items.slice(at)])
  }
  // Moves to the new line as soon as it is on the page.
  useLayoutEffect(() => {
    if (next.current !== null) box.current.querySelectorAll('input')[next.current]?.focus()
    next.current = null
  }, [items.length])
  return (
    <div ref={box}>
      <ul className="grid grid-cols-1 gap-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            <input
              type="text" className="field" aria-label={`${label}, line ${i + 1}`} value={item}
              onChange={(e) => onChange(items.map((v, n) => (n === i ? e.target.value : v)))}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); add(i + 1) } }}
            />
            <Move i={i} last={items.length - 1} name={`line ${i + 1}`} onMove={(a, b) => onChange(moved(items, a, b))} onRemove={() => onChange(items.filter((_, n) => n !== i))} />
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-plain mt-2" onClick={() => add(items.length)}><Plus size={18} aria-hidden="true" />Add a line</button>
    </div>
  )
}

const nameOf = (fields, row) => {
  const first = fields.find((f) => ['text', 'nepali'].includes(f.type))
  return (first && row[first.key]) || ''
}

function Rows({ field: f, items, onChange, errors, fix, path, choices }) {
  // Keys that follow each row when it moves, so that an open row stays open.
  const counter = useRef(items.length)
  const [keys, setKeys] = useState(() => items.map((_, i) => i))
  const [added, setAdded] = useState(null)
  const update = (nextItems, nextKeys) => { fix(path, true); setKeys(nextKeys); onChange(nextItems) }
  const add = () => {
    const key = counter.current++
    setAdded(key)
    update([...items, emptyRow(f.fields)], [...keys, key])
  }
  return (
    <div>
      <ul className="grid grid-cols-1 gap-2">
        {items.map((row, i) => {
          const wrong = Object.keys(errors).some((e) => e.startsWith(`${path}.${i}.`))
          const name = nameOf(f.fields, row)
          return (
            <Row key={keys[i]} startOpen={keys[i] === added} wrong={wrong}
              title={name || <span className="font-normal text-body">New {f.item}</span>}
              move={<Move i={i} last={items.length - 1} name={name || `${f.item} ${i + 1}`} onMove={(a, b) => update(moved(items, a, b), moved(keys, a, b))} onRemove={() => update(items.filter((_, n) => n !== i), keys.filter((_, n) => n !== i))} />}
            >
              <Fields fields={f.fields} value={row} onChange={(v) => onChange(items.map((old, n) => (n === i ? v : old)))} errors={errors} fix={fix} path={`${path}.${i}.`} choices={choices} />
            </Row>
          )
        })}
      </ul>
      <button type="button" className="btn btn-plain mt-2" onClick={add}><Plus size={18} aria-hidden="true" />Add {/^[aeiou]/.test(f.item) ? 'an' : 'a'} {f.item}</button>
    </div>
  )
}

function Row({ title, move, startOpen, wrong, children }) {
  const [open, setOpen] = useState(startOpen)
  useEffect(() => { if (wrong) setOpen(true) }, [wrong])
  return (
    <li className={`rounded-md border bg-white ${wrong ? 'border-[#a32018]' : 'border-line'}`}>
      <div className="flex items-center gap-1 pr-1">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 px-3 text-left font-medium text-ink">
          <ChevronDown size={18} aria-hidden="true" className={`shrink-0 ${open ? '' : '-rotate-90'}`} /><span className="truncate">{title}</span>
        </button>
        {move}
      </div>
      {open && <div className="border-t border-line p-4">{children}</div>}
    </li>
  )
}

// ── Pictures and files ───────────────────────────────────────
function MediaField({ field: f, value, onChange, altError }) {
  const [picking, setPicking] = useState(false)
  const id = useId()
  const isImage = f.type === 'image'
  return (
    <div>
      {value && isImage && <img src={mediaUrl(value.src)} alt="" className="mb-3 max-h-48 max-w-full rounded-md border border-line bg-[#e2eaf5] object-contain" />}
      {value && !isImage && <p className="mb-2"><a className="link" href={mediaUrl(value.src)} target="_blank" rel="noreferrer">{value.name || 'Open the file'}</a></p>}
      <div className="flex gap-2">
        <button type="button" className="btn btn-plain" onClick={() => setPicking(true)}>{value ? 'Change' : isImage ? 'Choose a picture' : 'Choose a PDF'}</button>
        {value && <button type="button" className="btn btn-plain" onClick={() => onChange(null)}>Remove</button>}
      </div>
      {value && isImage && (
        <div className="mt-3">
          <Labeled id={id} label="Description" hint="For people who cannot see the picture, for example “Students in the lab”." error={altError}>
            <input id={id} type="text" className="field" value={value.alt || ''} aria-invalid={altError ? 'true' : undefined} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
          </Labeled>
        </div>
      )}
      {picking && (
        <FilePicker
          kind={isImage ? 'image' : 'pdf'}
          onClose={() => setPicking(false)}
          onPick={(file) => { setPicking(false); onChange(isImage ? { src: file.src, alt: value?.alt || '' } : { src: file.src, name: file.name }) }}
        />
      )}
    </div>
  )
}

// ── Articles ─────────────────────────────────────────────────
function MarkdownField({ wrap, own, value, onChange }) {
  const area = useRef(null)
  const [preview, setPreview] = useState(false)
  const [picking, setPicking] = useState(false)

  const insert = (before, after = '', sample = '') => {
    const { selectionStart: a, selectionEnd: b } = area.current
    const inner = value.slice(a, b) || sample
    onChange(value.slice(0, a) + before + inner + after + value.slice(b))
    requestAnimationFrame(() => { area.current.focus(); area.current.setSelectionRange(a + before.length, a + before.length + inner.length) })
  }
  const newLine = () => { const at = area.current.selectionStart; return at === 0 || value.slice(0, at).endsWith('\n\n') ? '' : value[at - 1] === '\n' ? '\n' : '\n\n' }
  const tool = (Icon, label, run) => <button type="button" className="icon-btn" aria-label={label} title={label} disabled={preview} onClick={run}><Icon size={19} /></button>

  return (
    <>
      {wrap(
        <div className="overflow-hidden rounded-md border border-[#7f8da6] bg-white">
          <div className="flex flex-wrap items-center border-b border-line px-1">
            {tool(Heading2, 'Heading', () => insert(`${newLine()}### `, '\n\n', 'Heading'))}
            {tool(Bold, 'Bold', () => insert('**', '**', 'bold text'))}
            {tool(List, 'List', () => insert(`${newLine()}- `, '', 'First point'))}
            {tool(LinkIcon, 'Link', () => insert('[', '](https://)', 'link text'))}
            {tool(ImageIcon, 'Picture', () => setPicking(true))}
            <span className="ml-auto flex">
              {[['Write', false], ['Preview', true]].map(([label, on]) => <button key={label} type="button" className="tab !mr-4" aria-pressed={preview === on} onClick={() => setPreview(on)}>{label}</button>)}
            </span>
          </div>
          {preview
            ? <div className="prose min-h-96 max-w-[66ch] p-5 text-lg">{value.trim() ? <Markdown text={value} /> : <p>There is nothing to preview yet.</p>}</div>
            : <textarea {...own} ref={area} rows={22} className="block w-full resize-y bg-white p-4 text-ink outline-offset-[-3px]" />}
        </div>,
      )}
      {picking && (
        <FilePicker kind="image" onClose={() => setPicking(false)} onPick={(file) => { setPicking(false); insert(`${newLine()}![`, `](${file.src})\n\n`, 'Describe the picture') }} />
      )}
    </>
  )
}
