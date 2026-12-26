import { useState } from 'react'
import { Plus } from 'lucide-react'
import { usePanel } from './Admin'
import api, { problem } from './api'
import { Dialog, Labeled, Tag, Title, Waiting, dayOf, useLoad, useSay } from './parts'

const ROLES = { owner: 'Owner', editor: 'Editor' }

function PersonForm({ person, onClose, onDone }) {
  const [values, setValues] = useState({ name: person?.name || '', email: person?.email || '', role: person?.role || 'editor', password: '' })
  const [state, setState] = useState({ busy: false, message: '', errors: {} })
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setState({ busy: true, message: '', errors: {} })
    try {
      if (person) await api.patch(`/users/${person.id}`, { name: values.name, role: values.role, password: values.password || undefined })
      else await api.post('/users', values)
      onDone(person ? 'Saved.' : `${values.name} can now sign in.`)
    } catch (err) { setState({ busy: false, ...problem(err) }) }
  }
  return (
    <Dialog title={person ? person.name : 'Add a person'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        <Labeled id="p-name" label="Name" error={state.errors.name}><input id="p-name" className="field" required value={values.name} onChange={set('name')} /></Labeled>
        {!person && <Labeled id="p-email" label="Email" error={state.errors.email}><input id="p-email" type="email" className="field" required value={values.email} onChange={set('email')} /></Labeled>}
        <Labeled id="p-role" label="Can do" hint="Only owners can manage accounts.">
          <select id="p-role" className="field" value={values.role} onChange={set('role')}>
            <option value="editor">Editor: website, messages and subscribers</option>
            <option value="owner">Owner: everything</option>
          </select>
        </Labeled>
        <Labeled id="p-password" label={person ? 'New password' : 'Password'} optional={!!person} error={state.errors.password} hint={person ? 'Leave empty to keep the current one. A new one signs them out everywhere.' : '10 characters or more. Share it privately. They can change it under “Your account”.'}>
          <input id="p-password" type="text" autoComplete="off" className="field" required={!person} minLength={10} value={values.password} onChange={set('password')} />
        </Labeled>
        {state.message && !Object.keys(state.errors).length && <p role="alert" className="font-medium text-[#a32018]">{state.message}</p>}
        <button className="btn btn-primary" disabled={state.busy}>{person ? 'Save' : 'Add'}</button>
      </form>
    </Dialog>
  )
}

export function Accounts() {
  const say = useSay()
  const { user } = usePanel()
  const { data, error, reload } = useLoad(() => api.get('/users'), [])
  const [open, setOpen] = useState(null)
  const run = async (request, done) => {
    try { await request(); await reload(); say.show(done) } catch (err) { say.show(problem(err).message, true) }
  }
  const remove = async (u) => {
    if (await say.ask({ title: `Delete ${u.name}?`, text: <p>They will be signed out and lose access. Everything they saved stays on the website.</p>, yes: 'Delete', danger: true })) run(() => api.delete(`/users/${u.id}`), `${u.name} was deleted.`)
  }
  return (
    <>
      <Title text="The people who can sign in here." actions={<button type="button" className="btn btn-primary" onClick={() => setOpen('new')}><Plus size={18} aria-hidden="true" />Add a person</button>}>Accounts</Title>
      {!data ? <Waiting error={error} reload={reload} /> : (
        <div className="card overflow-x-auto">
          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Last sign-in</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {data.map((u) => (
                <tr key={u.id}>
                  <td><span className="font-semibold text-ink">{u.name}</span><span className="hint block break-all">{u.email}</span></td>
                  <td>{ROLES[u.role]} {!u.is_active && <Tag color="red">Blocked</Tag>}</td>
                  <td className="whitespace-nowrap">{u.last_login_at ? dayOf(u.last_login_at) : 'Never'}</td>
                  <td className="text-right">
                    {u.id === user.id ? <span className="hint">You</span> : (
                      <span className="flex justify-end gap-4">
                        <button type="button" className="link" aria-label={`Edit ${u.name}`} onClick={() => setOpen(u)}>Edit</button>
                        <button type="button" className="link" aria-label={`${u.is_active ? 'Block' : 'Unblock'} ${u.name}`} onClick={() => run(() => api.patch(`/users/${u.id}`, { is_active: !u.is_active }), u.is_active ? `${u.name} can no longer sign in.` : `${u.name} can sign in again.`)}>{u.is_active ? 'Block' : 'Unblock'}</button>
                        <button type="button" className="link" aria-label={`Delete ${u.name}`} onClick={() => remove(u)}>Delete</button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && <PersonForm person={open === 'new' ? null : open} onClose={() => setOpen(null)} onDone={(text) => { setOpen(null); reload(); say.show(text) }} />}
    </>
  )
}

export function MyAccount() {
  const say = useSay()
  const { user } = usePanel()
  const [values, setValues] = useState({ current: '', password: '', again: '' })
  const [state, setState] = useState({ busy: false, message: '', errors: {} })
  const input = (key, autoComplete) => ({ id: `my-${key}`, type: 'password', required: true, autoComplete, className: 'field', value: values[key], onChange: (e) => setValues({ ...values, [key]: e.target.value }) })
  const submit = async (e) => {
    e.preventDefault()
    if (values.password !== values.again) return setState({ busy: false, message: '', errors: { again: 'The two passwords are not the same.' } })
    setState({ busy: true, message: '', errors: {} })
    try {
      await api.post('/password', { current: values.current, password: values.password })
      setValues({ current: '', password: '', again: '' })
      setState({ busy: false, message: '', errors: {} })
      say.show('Your password was changed. Other browsers were signed out.')
    } catch (err) { setState({ busy: false, ...problem(err) }) }
  }
  return (
    <>
      <Title text={`${user.name}, ${user.email}. ${ROLES[user.role]}.`}>Your account</Title>
      <form onSubmit={submit} className="card grid max-w-lg gap-4 p-5 sm:p-6">
        <h2>Change your password</h2>
        <Labeled id="my-current" label="Current password"><input {...input('current', 'current-password')} /></Labeled>
        <Labeled id="my-password" label="New password" hint="10 characters or more." error={state.errors.password}><input {...input('password', 'new-password')} minLength={10} /></Labeled>
        <Labeled id="my-again" label="New password again" error={state.errors.again}><input {...input('again', 'new-password')} /></Labeled>
        {state.message && !state.errors.password && <p role="alert" className="font-medium text-[#a32018]">{state.message}</p>}
        <button className="btn btn-primary justify-self-start" disabled={state.busy}>Change password</button>
      </form>
    </>
  )
}
