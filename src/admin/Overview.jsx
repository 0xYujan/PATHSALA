import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { usePanel } from './Admin'
import api from './api'
import { Tag, Title, Waiting, useLoad, when } from './parts'

const ADD = [['articles', 'Article'], ['events', 'Event'], ['news', 'News item'], ['jobs', 'Job'], ['services', 'Service'], ['education', 'Education program']]
const toEdit = (r) => (r.kind === 'page' ? `/admin/pages/${r.key}` : `/admin/lists/${r.collection}/${r.id}`)

function Card({ title, more, children }) {
  return (
    <section className="card p-5">
      <div className="mb-3 flex items-baseline justify-between gap-4"><h2>{title}</h2>{more}</div>
      {children}
    </section>
  )
}

export default function Overview() {
  const { user } = usePanel()
  const { data, error, reload } = useLoad(async () => {
    const [messages, subscribers, recent, broken] = await Promise.all([api.get('/messages'), api.get('/subscribers'), api.get('/recent'), api.get('/broken-links')])
    return { messages, subscribers, recent, broken }
  }, [])
  if (!data) return <Waiting error={error} reload={reload} />
  const { messages, subscribers, recent, broken } = data
  const unread = messages.counts.new || 0

  return (
    <>
      <Title text={`${unread === 0 ? 'No new messages' : unread === 1 ? '1 new message' : `${unread} new messages`}, ${subscribers.active} ${subscribers.active === 1 ? 'subscriber' : 'subscribers'}.`}>{`Hello, ${user.name.split(' ')[0]}`}</Title>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Add something new">
        {ADD.map(([key, label]) => <Link key={key} to={`/admin/lists/${key}/new`} className="btn btn-plain"><Plus size={18} aria-hidden="true" />{label}</Link>)}
      </div>
      {broken.length > 0 && (
        <section className="mb-5 rounded-lg border border-[#e0b04a] bg-[#fff8e6] p-5">
          <h2>{broken.length === 1 ? 'One link does not work' : `${broken.length} links do not work`}</h2>
          <p>They go to pages that were deleted, hidden or never existed.</p>
          <ul className="mt-2 list-disc pl-5">
            {broken.map((b, i) => <li key={i}><Link className="link" to={toEdit(b)}>{b.where}</Link> links to <span className="break-all text-ink">{b.link}</span></li>)}
          </ul>
        </section>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Latest messages" more={<Link className="link" to="/admin/messages">All messages</Link>}>
          {messages.items.length === 0 ? <p>No messages yet.</p> : (
            <ul className="divide-y divide-line">
              {messages.items.slice(0, 6).map((m) => (
                <li key={m.id}>
                  <Link to={`/admin/messages/${m.id}`} className="flex items-start justify-between gap-3 py-2.5 hover:text-accent">
                    <span className="min-w-0"><span className="block truncate font-medium text-ink">{m.subject}</span><span className="hint block truncate">{m.name}, {when(m.created_at)}</span></span>
                    {m.status === 'new' && <Tag color="yellow">New</Tag>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Latest changes">
          {recent.length === 0 ? <p>Nobody has changed the website yet. Start with <Link className="link" to="/admin/pages/home">the home page</Link>.</p> : (
            <ul className="divide-y divide-line">
              {recent.map((r) => (
                <li key={`${r.kind}-${r.key || r.id}`}>
                  <Link to={toEdit(r)} className="block py-2.5 hover:text-accent"><span className="block truncate font-medium text-ink">{r.label}</span><span className="hint">{r.by}, {when(r.at)}</span></Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
