import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ChevronRight, Plus } from 'lucide-react'
import { useContent } from '../lib/content'
import { usePanel } from './Admin'
import api, { problem } from './api'
import { Tag, Title, Waiting, dayOf, useLoad, useSay } from './parts'

// ── All pages, or all settings ───────────────────────────────
const SETTINGS_TEXT = {
  company: 'Name, logo, phone, email, address and social links',
  navigation: 'The menu at the top of every page',
  footer: 'Links and newsletter sign-up at the bottom of every page',
  colors: 'The colors of the website',
  labels: 'Form labels, error messages and other small text',
}

export function PagesScreen({ group }) {
  const { schema } = usePanel()
  const pages = Object.entries(schema.pages).filter(([, p]) => p.group === group)
  const lists = group === 'Settings' ? Object.entries(schema.collections).filter(([, c]) => c.group === 'Settings') : []
  const row = (to, label, text) => (
    <li key={to}>
      <Link to={to} className="flex min-h-14 items-center gap-4 px-5 py-2.5 hover:bg-[#f6f9fd]">
        <span className="min-w-0 flex-1"><span className="font-semibold text-ink">{label}</span>{text && <span className="hint block">{text}</span>}</span>
        <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-accent" />
      </Link>
    </li>
  )
  return (
    <>
      <Title text={group === 'Pages' ? 'The headings, text and buttons of each page. Services, courses, articles and other lists are in the menu on the left.' : undefined}>{group}</Title>
      <ul className="card divide-y divide-line">
        {pages.map(([key, p]) => row(`/admin/pages/${key}`, p.label, group === 'Pages' ? p.path || 'Shown when an address does not exist' : SETTINGS_TEXT[key]))}
        {lists.map(([key, c]) => row(`/admin/lists/${key}`, c.label, c.hint))}
      </ul>
    </>
  )
}

// ── One list ─────────────────────────────────────────────────
function useShown(info, name) {
  const field = info?.fields.find((f) => f.key === info.show)
  const groups = useLoad(() => (field?.type === 'ref' ? api.get('/choices').then((c) => c.refs[field.collection]) : Promise.resolve([])), [name])
  return (item) => {
    const value = item.data[info.show]
    if (!field || !value) return ''
    if (field.type === 'date') return dayOf(value)
    if (field.type === 'select') return field.options.find((o) => o.value === value)?.label
    if (field.type === 'ref') return groups.data?.find((g) => g.value === value)?.label || ''
    return value
  }
}

export function ListScreen() {
  const { name } = useParams()
  const { schema } = usePanel()
  const { refresh } = useContent()
  const say = useSay()
  const info = schema.collections[name]
  const { data: items, error, reload, setData } = useLoad(() => (info ? api.get(`/lists/${name}`) : Promise.resolve([])), [name])
  const [query, setQuery] = useState('')
  const shown = useShown(info, name)
  if (!info) return <Navigate to="/admin" replace />

  const siblings = Object.entries(schema.collections).filter(([, c]) => c.group === info.group && c.group !== 'Settings')
  const canOrder = info.sort === 'position' && !query.trim()
  const found = (items || []).filter((i) => `${i.data[info.title]} ${shown(i)}`.toLowerCase().includes(query.trim().toLowerCase()))

  const move = async (from, to) => {
    const next = [...items]
    next.splice(to, 0, next.splice(from, 1)[0])
    setData(next)
    try {
      await api.put(`/lists/${name}/order`, { ids: next.map((i) => i.id) })
      refresh()
    } catch (err) {
      say.show(problem(err).message, true)
      reload()
    }
  }

  return (
    <>
      <Title
        text={info.hint}
        back={info.group === 'Settings' && <Link to="/admin/settings" className="mb-2 inline-block font-medium text-accent hover:underline">Settings</Link>}
        actions={<Link to={`/admin/lists/${name}/new`} className="btn btn-primary"><Plus size={18} aria-hidden="true" />New {info.one}</Link>}
      >
        {info.label}
      </Title>
      {siblings.length > 1 && (
        <nav aria-label={info.group} className="mb-5 flex flex-wrap border-b border-line">
          {siblings.map(([key, c]) => <Link key={key} to={`/admin/lists/${key}`} className="tab flex items-center" aria-current={key === name ? 'page' : undefined}>{c.label}</Link>)}
        </nav>
      )}
      {!items ? <Waiting error={error} reload={reload} /> : items.length === 0 ? (
        <div className="card p-8"><p className="text-ink">There is nothing here yet.</p><p>Add the first {info.one} with the button above.</p></div>
      ) : (
        <>
          {items.length > 7 && (
            <div className="mb-4 max-w-sm">
              <label htmlFor="list-search" className="sr-only">Search {info.label.toLowerCase()}</label>
              <input id="list-search" type="search" placeholder="Search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          )}
          <ul className="card divide-y divide-line">
            {found.map((item, i) => (
              <li key={item.id} className="flex items-center gap-1 pr-2 hover:bg-[#f6f9fd]">
                <Link to={`/admin/lists/${name}/${item.id}`} className="flex min-h-14 min-w-0 flex-1 flex-wrap items-center gap-x-4 px-5 py-2.5">
                  <span className="min-w-0 flex-1 basis-60 font-semibold text-ink">{item.data[info.title]}</span>
                  <span className="hint line-clamp-1 min-w-0 basis-56">{shown(item)}</span>
                  {!item.published && <Tag>Hidden</Tag>}
                </Link>
                {canOrder && (
                  <>
                    <button type="button" className="icon-btn" aria-label={`Move ${item.data[info.title]} up`} disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp size={18} /></button>
                    <button type="button" className="icon-btn" aria-label={`Move ${item.data[info.title]} down`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)}><ArrowDown size={18} /></button>
                  </>
                )}
              </li>
            ))}
            {found.length === 0 && <li className="p-5">Nothing matches “{query}”.</li>}
          </ul>
          <p className="hint mt-3">
            {info.sort === 'position' ? 'The website shows them in this order. Use the arrows to change it.' : info.sort.startsWith('-') ? 'The newest comes first, on the website too.' : 'Sorted from A to Z, on the website too.'}
          </p>
        </>
      )}
    </>
  )
}
