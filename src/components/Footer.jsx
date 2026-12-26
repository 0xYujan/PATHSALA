import { useState } from 'react'
import { Link } from 'react-router-dom'
import { subscribe } from '../lib/api'
import { site } from '../data/site'

const COLUMNS = [
  ['Learn', [
    ['/education', 'Education programs'],
    ['/education/certifications', 'Certifications'],
    ['/services/nepali-language-classes', 'Nepali classes'],
    ['/knowledge-hub', 'Knowledge hub'],
    ['/blog', 'Articles'],
  ]],
  ['Work with us', [
    ['/services', 'Services'],
    ['/partnerships', 'Partnerships'],
    ['/programs/startup-incubation', 'Startup incubation'],
    ['/careers', 'Careers'],
    ['/events', 'Events'],
  ]],
  ['About', [
    ['/about', 'Our story'],
    ['/research', 'Research'],
    ['/research-library', 'Research library'],
    ['/projects', 'Projects'],
    ['/newsroom', 'News'],
  ]],
]

function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState({ busy: false, ok: null, text: '' })

  const submit = async (e) => {
    e.preventDefault()
    setState({ busy: true, ok: null, text: '' })
    try {
      const { data } = await subscribe(email)
      setState({ busy: false, ok: true, text: data.message })
      setEmail('')
    } catch {
      setState({ busy: false, ok: false, text: 'We could not sign you up. Check the address and try again.' })
    }
  }

  return (
    <form onSubmit={submit} className="max-w-md">
      <label htmlFor="newsletter-email" className="font-display text-xl font-semibold text-white">Get new articles by email</label>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input id="newsletter-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        <button className="btn btn-marigold shrink-0" disabled={state.busy}>{state.busy ? 'Signing up…' : 'Sign up'}</button>
      </div>
      <p role="status" className={`mt-2 min-h-6 ${state.ok === false ? 'text-marigold' : 'text-sky'}`}>{state.text}</p>
    </form>
  )
}

export default function Footer() {
  return (
    <footer className="bg-ink text-[#c3d0e6]">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.25fr_2fr] lg:gap-20">
        <div>
          <p className="font-display text-2xl font-semibold text-white">{site.name}</p>
          <address className="mt-3 not-italic leading-relaxed">
            {site.address}<br />
            <a href={site.phoneHref} className="hover:text-white hover:underline">{site.phone}</a><br />
            <a href={`mailto:${site.email}`} className="break-words hover:text-white hover:underline">{site.email}</a>
          </address>
          <div className="mt-9"><Newsletter /></div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
          {COLUMNS.map(([title, links]) => (
            <div key={title} className="border-t-4 border-sky pt-4">
              <h2 className="text-lg font-semibold tracking-normal text-white">{title}</h2>
              <ul className="mt-2">
                {links.map(([to, label]) => (
                  <li key={to}><Link to={to} className="block py-1.5 leading-snug hover:text-white hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="wrap"><div className="flex flex-col gap-3 border-t border-white/20 py-6 text-base sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} {site.name}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {site.social.map((s) => (
            <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">{s.label}</a></li>
          ))}
        </ul>
      </div></div>
    </footer>
  )
}
