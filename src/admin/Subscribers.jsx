import { useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import api, { download, problem } from './api'
import { Labeled, Pages, Tag, Title, Waiting, dayOf, useLoad, useSay } from './parts'

export default function Subscribers() {
  const say = useSay()
  const [show, setShow] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [email, setEmail] = useState('')
  const [wrong, setWrong] = useState('')
  const { data, error, reload } = useLoad(() => api.get('/subscribers', { params: { active: show || undefined, q, page } }), [show, q, page])

  const run = async (request, done) => {
    try { await request(); await reload(); say.show(done); return true } catch (err) { say.show(problem(err).message, true); return false }
  }
  const add = async (e) => {
    e.preventDefault()
    setWrong('')
    try { await api.post('/subscribers', { email: email.trim() }); setEmail(''); await reload(); say.show('Added to the list.') } catch (err) { setWrong(problem(err).message) }
  }
  const remove = async (s) => {
    if (await say.ask({ title: `Delete ${s.email}?`, text: <p>This removes the address completely. To stop sending to it but keep a record, choose “Unsubscribe” instead.</p>, yes: 'Delete', danger: true })) run(() => api.delete(`/subscribers/${s.id}`), 'Deleted.')
  }

  return (
    <>
      <Title
        text={data && `${data.active} ${data.active === 1 ? 'person gets' : 'people get'} new articles by email. The website does not send emails itself, so download the list and use it in your email service.`}
        actions={<a href={download('/subscribers.csv')} className="btn btn-plain"><Download size={18} aria-hidden="true" />Download the list</a>}
      >
        Subscribers
      </Title>
      <form onSubmit={add} className="card mb-6 p-5">
        <Labeled id="new-email" label="Add an address" hint="Only add people who agreed to get your emails." error={wrong}>
          <span className="flex max-w-lg gap-2">
            <input id="new-email" type="email" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn btn-plain">Add</button>
          </span>
        </Labeled>
      </form>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-b border-line">
        <div className="flex">
          {[['', 'All'], ['true', 'Subscribed'], ['false', 'Unsubscribed']].map(([key, label]) => <button key={key} type="button" className="tab" aria-pressed={show === key} onClick={() => { setShow(key); setPage(1) }}>{label}</button>)}
        </div>
        <input type="search" aria-label="Search subscribers" placeholder="Search" className="field mb-2 sm:!w-64" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
      </div>
      {!data ? <Waiting error={error} reload={reload} /> : data.items.length === 0 ? <p className="card p-8 text-ink">{q || show ? 'Nobody matches.' : 'Nobody has signed up yet. The sign-up form is at the bottom of every page.'}</p> : (
        <div className="card overflow-x-auto">
          <table>
            <thead><tr><th>Email</th><th>Since</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {data.items.map((s) => (
                <tr key={s.id}>
                  <td className="break-all text-ink">{s.email}</td>
                  <td className="whitespace-nowrap">{dayOf(s.subscribed_at)}</td>
                  <td>{s.is_active ? <Tag color="green">Subscribed</Tag> : <Tag>Unsubscribed</Tag>}</td>
                  <td>
                    <span className="flex items-center justify-end gap-1">
                      <button type="button" className="link whitespace-nowrap px-2" aria-label={`${s.is_active ? 'Unsubscribe' : 'Subscribe again'}: ${s.email}`} onClick={() => run(() => api.patch(`/subscribers/${s.id}`, { is_active: !s.is_active }), s.is_active ? 'Unsubscribed.' : 'Subscribed again.')}>{s.is_active ? 'Unsubscribe' : 'Subscribe again'}</button>
                      <button type="button" className="icon-btn" aria-label={`Delete ${s.email}`} onClick={() => remove(s)}><Trash2 size={18} /></button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pages page={page} total={data.total} perPage={data.per_page} onChange={setPage} />}
    </>
  )
}
