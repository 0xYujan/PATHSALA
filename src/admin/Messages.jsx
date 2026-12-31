import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, Reply, Trash2 } from 'lucide-react'
import { usePanel } from './Admin'
import api, { download, problem } from './api'
import { Labeled, Pages, Tag, Title, Waiting, useLoad, useSay, when } from './parts'

const STATUS = { new: ['New', 'yellow'], read: ['Read', 'gray'], replied: ['Replied', 'green'], archived: ['Archived', 'gray'], spam: ['Spam', 'gray'] }
const TABS = [['inbox', 'Inbox'], ['new', 'New'], ['replied', 'Replied'], ['archived', 'Archived'], ['spam', 'Spam']]
const StatusTag = ({ status }) => <Tag color={STATUS[status][1]}>{STATUS[status][0]}</Tag>

export function MessagesScreen() {
  const say = useSay()
  const { countUnread } = usePanel()
  const [params, setParams] = useSearchParams()
  const show = params.get('show') || 'inbox'
  const page = Number(params.get('page')) || 1
  const q = params.get('q') || ''
  const [typed, setTyped] = useState(q)
  const [chosen, setChosen] = useState([])
  const { data, error, reload } = useLoad(() => api.get('/messages', { params: { show, q, page } }), [show, q, page])

  const go = (next) => { setChosen([]); setParams(Object.fromEntries(Object.entries({ show, q, ...next }).filter(([, v]) => v && v !== 'inbox'))) }
  const act = async (action, done) => {
    const many = chosen.length === 1 ? '1 message' : `${chosen.length} messages`
    if (action === 'delete' && !await say.ask({ title: `Delete ${many}?`, text: <p>This cannot be undone.</p>, yes: 'Delete', danger: true })) return
    try {
      await api.post('/messages/chosen', { ids: chosen, action })
      setChosen([])
      await reload()
      countUnread()
      say.show(`${many} ${done}.`)
    } catch (err) { say.show(problem(err).message, true) }
  }

  const testAlert = async () => {
    try { await api.post('/messages/test-alert'); say.show(`Sent. Check ${data.email_alerts}.`) } catch (err) { say.show(problem(err).message, true) }
  }

  return (
    <>
      <Title
        text="Everything people send through the forms on the website."
        actions={<a href={download('/messages.csv')} className="btn btn-plain"><Download size={18} aria-hidden="true" />Download as a spreadsheet</a>}
      >
        Messages
      </Title>
      {data && !data.email_alerts && <p className="card mb-5 px-5 py-3">Email alerts are off, so check here for new messages. To turn them on, fill in SMTP_USER, SMTP_PASS and NOTIFY_EMAIL in the settings file of the backend. The README explains how.</p>}
      {data?.email_alerts && <p className="mb-5">New messages are also sent to {data.email_alerts}. <button type="button" className="link" onClick={testAlert}>Send a test email</button></p>}
      {show === 'spam' && <p className="mb-5">These came from programs that fill in forms. You get no email about them, and they are not in the download.</p>}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-b border-line">
        <div className="flex flex-wrap">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" className="tab" aria-pressed={show === key} onClick={() => go({ show: key, page: '' })}>
              {label}{key !== 'inbox' && data?.counts[key] ? ` (${data.counts[key]})` : ''}
            </button>
          ))}
        </div>
        <form className="mb-2 flex w-full gap-2 sm:w-auto" onSubmit={(e) => { e.preventDefault(); go({ q: typed.trim(), page: '' }) }}>
          <input type="search" aria-label="Search messages" placeholder="Name, email or words" className="field" value={typed} onChange={(e) => { setTyped(e.target.value); if (!e.target.value) go({ q: '', page: '' }) }} />
          <button className="btn btn-plain">Search</button>
        </form>
      </div>

      {chosen.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2" role="region" aria-label="Chosen messages">
          <span className="mr-2 font-medium text-ink">{chosen.length} chosen</span>
          <button type="button" className="btn btn-plain" onClick={() => act('read', show === 'spam' ? 'moved to the inbox' : 'marked as read')}>{show === 'spam' ? 'Not spam' : 'Mark as read'}</button>
          {show !== 'archived' && show !== 'spam' && <button type="button" className="btn btn-plain" onClick={() => act('archived', 'archived')}>Archive</button>}
          {show !== 'spam' && <button type="button" className="btn btn-plain" onClick={() => act('spam', 'marked as spam')}>Mark as spam</button>}
          <button type="button" className="btn btn-danger" onClick={() => act('delete', 'deleted')}>Delete</button>
        </div>
      )}

      {!data ? <Waiting error={error} reload={reload} /> : data.items.length === 0 ? (
        <p className="card p-8 text-ink">{q ? `Nothing matches “${q}”.` : show === 'inbox' ? 'No messages yet. They will appear here when someone uses a form.' : 'No messages here.'}</p>
      ) : (
        <ul className="card divide-y divide-line">
          {data.items.map((m) => (
            <li key={m.id} className="flex items-start gap-3 px-4 hover:bg-[#f6f9fd]">
              <input
                type="checkbox" className="mt-4 h-5 w-5 shrink-0 accent-accent" aria-label={`Choose the message from ${m.name}`}
                checked={chosen.includes(m.id)} onChange={(e) => setChosen(e.target.checked ? [...chosen, m.id] : chosen.filter((id) => id !== m.id))}
              />
              <Link to={`/admin/messages/${m.id}`} className="grid min-w-0 flex-1 gap-x-5 gap-y-0.5 py-3 md:grid-cols-[13rem_minmax(0,1fr)_auto]">
                <span className={`truncate text-ink ${m.status === 'new' ? 'font-bold' : ''}`}>{m.name}</span>
                <span className="min-w-0"><span className={`block truncate text-ink ${m.status === 'new' ? 'font-bold' : ''}`}>{m.subject}</span><span className="hint block truncate">{m.body}</span></span>
                <span className="flex items-center gap-3 md:flex-col md:items-end md:gap-1"><span className="hint whitespace-nowrap">{when(m.created_at)}</span><StatusTag status={m.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pages page={page} total={data.total} perPage={data.per_page} onChange={(p) => go({ page: p })} />}
    </>
  )
}

export function MessageScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const say = useSay()
  const { countUnread } = usePanel()
  const { data: m, error, reload, setData } = useLoad(() => api.get(`/messages/${id}`), [id])
  const [notes, setNotes] = useState(null)

  const change = async (values, done) => {
    try {
      setData(await api.patch(`/messages/${id}`, values))
      countUnread()
      if (done) say.show(done)
      return true
    } catch (err) { say.show(problem(err).message, true); return false }
  }
  useEffect(() => { if (m?.status === 'new') change({ status: 'read' }) }, [m?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!m) return <Waiting error={error} reload={reload} />
  const written = notes ?? m.notes
  const remove = async () => {
    if (!await say.ask({ title: 'Delete this message?', text: <p>This cannot be undone.</p>, yes: 'Delete', danger: true })) return
    try { await api.delete(`/messages/${id}`); navigate('/admin/messages'); say.show('The message was deleted.') } catch (err) { say.show(problem(err).message, true) }
  }

  return (
    <>
      <Title
        back={<Link to="/admin/messages" className="mb-2 inline-flex min-h-8 items-center gap-1.5 font-medium text-accent hover:underline"><ArrowLeft size={18} aria-hidden="true" />Messages</Link>}
        actions={<StatusTag status={m.status} />}
      >
        {m.subject}
      </Title>
      <div className="card p-5 sm:p-6">
        <p className="text-ink"><b className="font-semibold">{m.name}</b> <a className="link break-all" href={`mailto:${m.email}`}>{m.email}</a></p>
        <p className="hint">{when(m.created_at)}</p>
        <div className="mt-5 border-t border-line pt-5">
          <p className="max-w-[70ch] whitespace-pre-wrap break-words text-ink">{m.body || 'No message was written.'}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <a className="btn btn-primary" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}><Reply size={18} aria-hidden="true" />Reply by email</a>
        {m.status !== 'replied' && <button type="button" className="btn btn-plain" onClick={() => change({ status: 'replied' }, 'Marked as replied.')}>Mark as replied</button>}
        {['archived', 'spam'].includes(m.status)
          ? <button type="button" className="btn btn-plain" onClick={() => change({ status: 'read' }, 'Moved to the inbox.')}>Move to inbox</button>
          : <button type="button" className="btn btn-plain" onClick={() => change({ status: 'archived' }, 'Archived.')}>Archive</button>}
        <button type="button" className="btn btn-danger" onClick={remove}><Trash2 size={18} aria-hidden="true" />Delete</button>
      </div>
      <form className="card mt-6 p-5 sm:p-6" onSubmit={async (e) => { e.preventDefault(); if (await change({ notes: written }, 'Note saved.')) setNotes(null) }}>
        <Labeled id="notes" label="Notes" hint="Only admins see this.">
          <textarea id="notes" className="field" rows={3} maxLength={5000} value={written} onChange={(e) => setNotes(e.target.value)} />
        </Labeled>
        <button className="btn btn-plain mt-3" disabled={written === m.notes}>Save note</button>
      </form>
    </>
  )
}
