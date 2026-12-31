import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Building2, ExternalLink, FileText, FlaskConical, GraduationCap, Handshake, Image, Inbox, LayoutDashboard, LogOut, Mail, Menu, Newspaper, Settings, UserRound, Users, Wrench, X } from 'lucide-react'
import './admin.css'
import api, { SIGNED_OUT } from './api'
import { SayProvider, Waiting, useLoad, useSay } from './parts'
import { Setup, SignIn } from './SignIn'
import Overview from './Overview'
import { ItemEditor, PageEditor } from './Editor'
import { ListScreen, PagesScreen } from './Lists'
import { MessageScreen, MessagesScreen } from './Messages'
import Subscribers from './Subscribers'
import Files from './Files'
import { Accounts, MyAccount } from './Accounts'

const Panel = createContext(null)
export const usePanel = () => useContext(Panel)

const GROUPS = [['Services', Wrench], ['Education', GraduationCap], ['Research', FlaskConical], ['Programs', Handshake], ['News and events', Newspaper], ['Company', Building2]]

function Sidebar({ open }) {
  const { schema, unread, user, signOut } = usePanel()
  const { pathname } = useLocation()
  const groupOf = (name) => schema.collections[name]?.group
  const [, , section, name] = pathname.split('/')
  const current = section === 'lists' ? groupOf(name) : section === 'pages' ? schema.pages[name]?.group : null
  const firstList = (group) => Object.keys(schema.collections).find((n) => groupOf(n) === group)

  const item = (to, Icon, label, active, badge) => (
    <li key={to}>
      <NavLink
        to={to}
        end={to === '/admin'}
        className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-md px-3 font-medium lg:min-h-10 ${(active ?? isActive) ? 'bg-white/15 text-white' : 'text-mist hover:bg-white/10 hover:text-white'}`}
      >
        <Icon size={19} aria-hidden="true" className="shrink-0" />{label}
        {badge > 0 && <span className="ml-auto rounded-full bg-marigold px-2 text-sm font-semibold text-ink"><span className="sr-only">New: </span>{badge}</span>}
      </NavLink>
    </li>
  )

  return (
    <nav aria-label="Admin" className={`${open ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-64 flex-col bg-ink lg:flex`}>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        <Link to="/admin" className="mb-4 block px-3 font-display text-xl font-semibold text-white">AI Pathshala admin</Link>
        <ul className="space-y-0.5">
          {item('/admin', LayoutDashboard, 'Overview')}
          {item('/admin/messages', Inbox, 'Messages', undefined, unread)}
          {item('/admin/subscribers', Mail, 'Subscribers')}
        </ul>
        <p className="mb-1 mt-4 px-3 text-sm font-semibold text-white">Website</p>
        <ul className="space-y-0.5">
          {item('/admin/pages', FileText, 'Pages', section === 'pages' && current !== 'Settings')}
          {GROUPS.map(([group, Icon]) => item(`/admin/lists/${firstList(group)}`, Icon, group, current === group))}
          {item('/admin/files', Image, 'Pictures and files')}
        </ul>
        <p className="mb-1 mt-4 px-3 text-sm font-semibold text-white">Setup</p>
        <ul className="space-y-0.5">
          {item('/admin/settings', Settings, 'Settings', section === 'settings' || current === 'Settings')}
          {user.role === 'owner' && item('/admin/accounts', Users, 'Accounts')}
          {item('/admin/me', UserRound, 'Your account')}
        </ul>
      </div>
      <div className="border-t border-white/15 px-3 py-2">
        <a href="/" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-md px-3 font-medium text-mist lg:min-h-10 hover:bg-white/10 hover:text-white"><ExternalLink size={19} aria-hidden="true" />Open the website</a>
        <button type="button" onClick={signOut} className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 font-medium text-mist lg:min-h-10 hover:bg-white/10 hover:text-white"><LogOut size={19} aria-hidden="true" />Sign out</button>
      </div>
    </nav>
  )
}

function Workspace({ user, setUser, onSignedOut }) {
  const say = useSay()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const { data: schema, error, reload: reloadSchema } = useLoad(() => api.get('/schema'), [])
  const [unread, setUnread] = useState(0)

  const countUnread = useCallback(() => api.get('/messages', { params: { show: 'new' } }).then((r) => setUnread(r.total), () => {}), [])
  useEffect(() => { countUnread(); const t = setInterval(countUnread, 60000); return () => clearInterval(t) }, [countUnread])
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])

  const signOut = async () => {
    try { await api.post('/logout'); onSignedOut() } catch { say.show('You are still signed in, because the server did not answer. Try again.', true) }
  }

  if (!schema) return <div className="admin p-8"><Waiting error={error} reload={reloadSchema} /></div>
  return (
    <Panel.Provider value={{ schema, reloadSchema, user, setUser, unread, countUnread, signOut }}>
      <div className="admin">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ink px-4 text-white lg:hidden">
          <span className="font-display text-lg font-semibold">AI Pathshala admin</span>
          <button type="button" className="flex h-11 items-center gap-2 px-2 font-semibold" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}{open ? 'Close' : 'Menu'}
          </button>
        </header>
        {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}
        <Sidebar open={open} />
        <main className="px-4 py-7 sm:px-8 lg:ml-64">
          <div className="mx-auto max-w-5xl">
            <Routes>
              <Route index element={<Overview />} />
              <Route path="messages" element={<MessagesScreen />} />
              <Route path="messages/:id" element={<MessageScreen />} />
              <Route path="subscribers" element={<Subscribers />} />
              <Route path="pages" element={<PagesScreen group="Pages" />} />
              <Route path="settings" element={<PagesScreen group="Settings" />} />
              <Route path="pages/:name" element={<PageEditor key={pathname} />} />
              <Route path="lists/:name" element={<ListScreen key={pathname} />} />
              <Route path="lists/:name/:id" element={<ItemEditor key={pathname} />} />
              <Route path="files" element={<Files />} />
              <Route path="accounts" element={user.role === 'owner' ? <Accounts /> : <Navigate to="/admin" replace />} />
              <Route path="me" element={<MyAccount />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </Panel.Provider>
  )
}

export default function Admin() {
  const [state, setState] = useState({ step: 'loading' })

  const start = useCallback(async () => {
    setState({ step: 'loading' })
    try {
      setState({ step: 'ready', user: await api.get('/me') })
    } catch (err) {
      if (err.response?.status !== 401) return setState({ step: 'failed', error: err })
      try {
        const { needed, needs_code: needsCode } = await api.get('/setup')
        setState({ step: needed ? 'setup' : 'signin', needsCode })
      } catch (error) {
        setState({ step: 'failed', error })
      }
    }
  }, [])
  useEffect(() => { start() }, [start])

  useEffect(() => {
    const tag = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' })
    document.head.appendChild(tag)
    document.title = 'Admin'
    // Whatever was being edited stays open behind the sign-in form.
    const ended = () => setState((s) => ({ ...s, ended: true }))
    window.addEventListener(SIGNED_OUT, ended)
    return () => { tag.remove(); window.removeEventListener(SIGNED_OUT, ended) }
  }, [])

  const enter = (user) => setState({ step: 'ready', user })
  if (state.step === 'setup') return <Setup needsCode={state.needsCode} onDone={enter} />
  if (state.step === 'signin') return <SignIn onDone={enter} />
  if (state.step !== 'ready') return <div className="admin p-8"><Waiting error={state.error} reload={start} /></div>
  return (
    <SayProvider>
      <Workspace user={state.user} setUser={(user) => setState((s) => ({ ...s, user }))} onSignedOut={() => setState({ step: 'signin' })} />
      {state.ended && <div className="fixed inset-0 z-50 overflow-y-auto"><SignIn ended onDone={enter} /></div>}
    </SayProvider>
  )
}
