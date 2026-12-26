import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useBlocker, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, History, Trash2 } from 'lucide-react'
import { useContent } from '../lib/content'
import { usePanel } from './Admin'
import api, { problem } from './api'
import Fields, { emptyRow } from './Fields'
import { Dialog, Tag, Title, Waiting, useLoad, useSay, when } from './parts'

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Asks before leaving with unsaved changes, and saves with Ctrl+S.
function useUnsaved(dirty, save) {
  const say = useSay()
  const leaving = useRef(false)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    say.ask({ title: 'Leave without saving?', text: <p>Your changes on this page will be lost.</p>, yes: 'Leave', no: 'Keep editing', danger: true })
      .then((yes) => (yes ? blocker.proceed() : blocker.reset()))
  }, [blocker.state]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!dirty) return undefined
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  useEffect(() => {
    const keys = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save() } }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })
  return leaving
}

function HistoryDialog({ url, onClose, onRestore }) {
  const { data, error, reload } = useLoad(() => api.get(url), [url])
  return (
    <Dialog title="Earlier versions" onClose={onClose}>
      {!data ? <Waiting error={error} reload={reload} /> : data.length === 0 ? <p>There are no earlier versions yet. One is kept each time you save a change.</p> : (
        <>
          <p className="mb-3">Choosing one puts it in the form. Nothing changes on the website until you save.</p>
          <ul className="card divide-y divide-line">
            {data.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2">
                <span>{when(r.saved_at)}<span className="hint block">{r.saved_by || 'First version'}</span></span>
                <button type="button" className="btn btn-plain" onClick={() => onRestore(r.data)}>Use this</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Dialog>
  )
}

// The form shared by pages and list items. `draft` is { data, slug, published }.
function Form({ sections, start, saved, url, title, tag, back, view, intro, meta, onSave, onDelete, after }) {
  const say = useSay()
  const { refresh } = useContent()
  const { data: choices, error, reload } = useLoad(() => api.get('/choices'), [])
  const [draft, setDraft] = useState(start)
  const [base, setBase] = useState(start)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [round, setRound] = useState(0)
  const [history, setHistory] = useState(false)
  const box = useRef(null)
  const dirty = !same(draft, base)

  // Also covers the parts of a button or picture. `deep` covers whole lists, whose rows have moved.
  const fix = (path, deep) => setErrors((old) => {
    const kept = Object.entries(old).filter(([key]) => key !== path && !(deep ? key.startsWith(`${path}.`) : /^(label|to|alt)$/.test(key.slice(path.length + 1)) && key.startsWith(`${path}.`)))
    return kept.length === Object.keys(old).length ? old : Object.fromEntries(kept)
  })
  const replace = (next) => { setDraft(next); setErrors({}); setRound((r) => r + 1) }
  const save = async () => {
    if (busy || (!dirty && saved)) return
    setBusy(true)
    try {
      const next = await onSave(draft, leaving)
      setErrors({})
      if (next) { setBase(next); replace(next) }
      refresh()
      say.show(draft.published === false ? 'Saved. This is hidden from the website.' : 'Saved. The website now shows this.')
    } catch (err) {
      const found = problem(err)
      setErrors(found.errors)
      say.show(found.message, true)
      requestAnimationFrame(() => {
        const first = box.current?.querySelector('[data-error]')
        first?.scrollIntoView({ block: 'center' })
        first?.querySelector('input, textarea, select, button')?.focus({ preventScroll: true })
      })
    } finally {
      setBusy(false)
    }
  }
  const leaving = useUnsaved(dirty, save)

  if (!choices) return <Waiting error={error} reload={reload} />
  return (
    <div ref={box} className="pb-24">
      <Title
        back={<Link to={back.to} className="mb-2 inline-flex min-h-8 items-center gap-1.5 font-medium text-accent hover:underline"><ArrowLeft size={18} aria-hidden="true" />{back.label}</Link>}
        text={intro}
        actions={(
          <>
            {view && saved && <a href={view} target="_blank" rel="noreferrer" className="btn btn-plain"><ExternalLink size={18} aria-hidden="true" />View on the website</a>}
            {saved && <button type="button" className="btn btn-plain" onClick={() => setHistory(true)}><History size={18} aria-hidden="true" />Earlier versions</button>}
          </>
        )}
      >
        {title}
      </Title>
      {tag}
      <datalist id="known-links">{choices.links.map((l) => <option key={l.path} value={l.path}>{l.label}</option>)}</datalist>

      <div key={round} className="grid grid-cols-1 gap-5">
        {meta?.({ draft, setDraft, errors, fix })}
        {sections.map((s) => (
          <section key={s.key || 'fields'} className="card p-5 sm:p-6" aria-label={s.label}>
            {s.label && <h2 className="mb-4">{s.label}</h2>}
            {s.hint && <p className="hint -mt-2 mb-4">{s.hint}</p>}
            <Fields
              fields={s.fields}
              value={s.key ? draft.data[s.key] : draft.data}
              onChange={(v) => setDraft((d) => ({ ...d, data: s.key ? { ...d.data, [s.key]: v } : v }))}
              errors={errors}
              fix={fix}
              path={s.key ? `${s.key}.` : ''}
              choices={choices}
            />
          </section>
        ))}
      </div>
      {after}
      {onDelete && saved && <button type="button" className="btn btn-danger mt-6" onClick={() => onDelete(leaving)}><Trash2 size={18} aria-hidden="true" />Delete</button>}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white px-4 py-3 sm:px-8 lg:left-64">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-2">
          <span className="mr-auto text-ink">{dirty ? 'You have unsaved changes' : saved ? 'Everything is saved' : ''}</span>
          {dirty && saved && <button type="button" className="btn btn-plain" onClick={() => replace(base)}>Undo changes</button>}
          <button type="button" className="btn btn-primary" onClick={save} disabled={busy || (!dirty && saved)}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
      {history && <HistoryDialog url={`${url}/history`} onClose={() => setHistory(false)} onRestore={(data) => { setHistory(false); replace({ ...draft, data }); say.show('The earlier version is in the form. Save to use it.') }} />}
    </div>
  )
}

const lastSaved = (row) => row.updated_by && <p className="hint -mt-4 mb-5">Last saved by {row.updated_by}, {when(row.updated_at)}</p>

// ── A page or a group of settings ────────────────────────────
export function PageEditor() {
  const { name } = useParams()
  const { schema } = usePanel()
  const info = schema.pages[name]
  const url = `/pages/${name}`
  const { data: row, error, reload, setData } = useLoad(() => api.get(url), [url])
  if (!row) return <Waiting error={error} reload={reload} />

  const settings = info.group === 'Settings'
  return (
    <Form
      sections={info.sections}
      start={{ data: row.data }}
      saved
      url={url}
      title={info.label}
      intro={info.hint}
      tag={lastSaved(row)}
      back={settings ? { to: '/admin/settings', label: 'Settings' } : { to: '/admin/pages', label: 'Pages' }}
      view={info.path}
      onSave={async ({ data }) => {
        const next = await api.put(url, { data, version: row.version })
        setData(next)
        return { data: next.data }
      }}
      after={info.lists.length > 0 && (
        <section className="card mt-5 p-5 sm:p-6">
          <h2>Also on this page</h2>
          <p className="mb-3 mt-1">These are kept in their own lists.</p>
          <ul className="flex flex-wrap gap-2">
            {info.lists.map((l) => <li key={l}><Link className="btn btn-plain" to={`/admin/lists/${l}`}>{schema.collections[l].label}</Link></li>)}
          </ul>
        </section>
      )}
    />
  )
}

// ── One item of a list ───────────────────────────────────────
const makeSlug = (text) => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100)

export function ItemEditor() {
  const { name, id } = useParams()
  const { schema, reloadSchema } = usePanel()
  const say = useSay()
  const navigate = useNavigate()
  const { refresh } = useContent()
  const info = schema.collections[name]
  const isNew = id === 'new'
  const url = `/lists/${name}/${id}`
  const { data: row, error, reload, setData } = useLoad(
    () => (!info ? Promise.resolve(null) : isNew ? Promise.resolve({ slug: '', published: true, data: emptyRow(info.fields) }) : api.get(url)), [url],
  )
  if (!info) return <Navigate to="/admin" replace />
  if (!row) return <Waiting error={error} reload={reload} />

  const pick = (r) => ({ slug: r.slug || '', published: r.published, data: r.data })
  const remove = async (leaving) => {
    let used
    try { used = await api.get(`${url}/uses`) } catch (err) { say.show(problem(err).message, true); return }
    const label = row.data[info.title]
    if (used.needed_by.length) {
      await say.ask({ title: 'This is in use', no: 'Close', text: <><p>“{label}” is used by these. Choose something else there first.</p><ul className="list-disc pl-5">{used.needed_by.map((u) => <li key={u}>{u}</li>)}</ul></> })
      return
    }
    const yes = await say.ask({
      title: `Delete “${label}”?`, yes: 'Delete', danger: true,
      text: (
        <>
          <p>This cannot be undone. To take it off the website but keep it, turn off “Show on the website” instead.</p>
          {used.linked_from.length > 0 && <><p>These places link to it, and the links will stop working:</p><ul className="list-disc pl-5">{used.linked_from.map((u) => <li key={u}>{u}</li>)}</ul></>}
        </>
      ),
    })
    if (!yes) return
    try {
      await api.delete(url)
      leaving.current = true
      reloadSchema()
      refresh()
      navigate(`/admin/lists/${name}`)
      say.show(`“${label}” was deleted.`)
    } catch (err) { say.show(problem(err).message, true) }
  }

  return (
    <Form
      sections={[{ fields: info.fields }]}
      start={pick(row)}
      saved={!isNew}
      url={url}
      title={isNew ? `New ${info.one}` : row.data[info.title]}
      tag={!isNew && lastSaved(row)}
      back={{ to: `/admin/lists/${name}`, label: info.label }}
      view={row.published ? row.path || info.page : null}
      onDelete={isNew ? null : remove}
      onSave={async (draft, leaving) => {
        if (isNew) {
          const made = await api.post(`/lists/${name}`, draft)
          leaving.current = true
          reloadSchema()
          navigate(`/admin/lists/${name}/${made.id}`, { replace: true })
          return null
        }
        const next = await api.put(url, { ...draft, version: row.version })
        setData(next)
        return pick(next)
      }}
      meta={({ draft, setDraft, errors, fix }) => (
        <section className="card grid grid-cols-1 gap-4 p-5 sm:p-6">
          <label className="flex items-center gap-3 font-medium text-ink">
            <input type="checkbox" role="switch" checked={draft.published} onChange={(e) => setDraft((d) => ({ ...d, published: e.target.checked }))} className="h-5 w-5 accent-accent" />
            Show on the website {!draft.published && <Tag>Hidden</Tag>}
          </label>
          {info.slug && (
            <div data-error={errors.slug ? '' : undefined}>
              <label htmlFor="slug" className="mb-1 block font-medium text-ink">{info.path ? 'Web address' : 'Short name'}</label>
              <div className="flex max-w-xl items-center gap-1">
                {info.path && <span>{info.path.replace('{slug}', '')}</span>}
                <input id="slug" type="text" className="field" value={draft.slug} placeholder={makeSlug(draft.data[info.title] || '')} aria-invalid={errors.slug ? 'true' : undefined} aria-describedby="slug-hint" onChange={(e) => { fix('slug'); setDraft((d) => ({ ...d, slug: e.target.value })) }} />
              </div>
              <p id="slug-hint" className="hint mt-1">{isNew ? 'Leave empty to make it from the title.' : info.path ? 'If you change this, the old address will send visitors to the new one.' : 'Used behind the scenes. You rarely need to change it.'}</p>
              {errors.slug && <p className="mt-1 font-medium text-[#a32018]">{errors.slug}</p>}
            </div>
          )}
        </section>
      )}
    />
  )
}
