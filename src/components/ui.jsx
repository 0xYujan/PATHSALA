import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, X } from 'lucide-react'
import SEOHead from './SEOHead'

// Top of every inner page. `word` is the page's name in Nepali, hung from the line.
export function PageHeader({ title, lead, word, path, crumbs = [], description, children }) {
  return (
    <>
      <SEOHead title={title} description={description || lead} path={path} crumbs={crumbs} />
      <div className="overflow-x-clip">
        <div className="wrap grid items-start gap-x-12 pb-12 pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:pb-20 lg:pt-14">
          <p lang="ne" aria-hidden="true" className="hang select-none justify-self-end text-[clamp(3.75rem,12vw,9.5rem)] text-blue lg:order-2">
            {word}
          </p>
          <div className="lg:pt-14">
            {crumbs.length > 0 && (
              <nav aria-label="Breadcrumb" className="mb-3">
                {crumbs.map(([to, label]) => (
                  <Link key={to} to={to} className="link">{label}</Link>
                ))}
              </nav>
            )}
            <h1 className="max-w-[20ch]">{title}</h1>
            {lead && <p className="lead mt-5">{lead}</p>}
            {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
          </div>
        </div>
      </div>
    </>
  )
}

export function Section({ id, title, text, tone = 'white', children, className = '' }) {
  const tones = { white: '', tint: 'bg-tint', blue: 'bg-blue text-white', ink: 'bg-ink text-[#c3d0e6]' }
  const dark = tone === 'blue' || tone === 'ink'
  return (
    <section id={id} className={`band ${tones[tone]} ${className}`}>
      <div className="wrap">
        {title && (
          <div className="mb-10 max-w-3xl lg:mb-14">
            <h2 className={dark ? 'text-white' : ''}>{title}</h2>
            {text && <p className="lead mt-3">{text}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

// Heading on the left, content on the right.
export function Split({ id, title, text, children, tone, aside }) {
  return (
    <Section id={id} tone={tone}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <h2>{title}</h2>
          {text && <p className="mt-3 max-w-md">{text}</p>}
          {aside}
        </div>
        <div>{children}</div>
      </div>
    </Section>
  )
}

// Columns that hang from a shared line.
export function Columns({ items, cols = 3, dark = false }) {
  const grid = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[cols]
  return (
    <ul className={`grid gap-x-10 gap-y-9 ${grid}`}>
      {items.map(([title, text]) => (
        <li key={title} className={`border-t-4 pt-4 ${dark ? 'border-sky' : 'border-blue'}`}>
          <h3 className={dark ? 'text-white' : ''}>{title}</h3>
          <p className="mt-1.5">{text}</p>
        </li>
      ))}
    </ul>
  )
}

// A list of links, one per row.
export function LinkRows({ items }) {
  return (
    <ul className="border-t border-line">
      {items.map(({ to, title, text, note }) => (
        <li key={to} className="border-b border-line">
          <Link to={to} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 py-5">
            <span className="grid gap-x-8 gap-y-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-baseline">
              <span className="font-display text-[1.3125rem] font-semibold leading-snug text-ink group-hover:text-blue">{title}</span>
              <span>{text}{note && <span className="block text-ink">{note}</span>}</span>
            </span>
            <ArrowRight aria-hidden="true" className="text-blue transition-transform group-hover:translate-x-1" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Checks({ items, cols = 1 }) {
  return (
    <ul className={`grid gap-x-10 gap-y-3 ${cols === 2 ? 'sm:grid-cols-2' : ''}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check size={22} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-blue" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function Steps({ items }) {
  return (
    <ol>
      {items.map(([title, text], i) => (
        <li key={title} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-5 pb-8 last:pb-0">
          {i < items.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[1.3125rem] top-11 w-0.5 bg-line" />}
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue font-display text-lg font-semibold text-white">{i + 1}</span>
          <div className="pt-1.5">
            <h3>{title}</h3>
            <p className="mt-1">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Faqs({ items }) {
  return (
    <div className="border-t border-line">
      {items.map(([q, a]) => (
        <details key={q} className="border-b border-line">
          <summary className="flex min-h-16 items-center justify-between gap-6 py-4 font-display text-xl font-semibold leading-snug text-ink hover:text-blue">
            {q}
            <ChevronDown aria-hidden="true" className="turn shrink-0 text-blue" />
          </summary>
          <p className="max-w-[65ch] pb-6">{a}</p>
        </details>
      ))}
    </div>
  )
}

export function FaqSection({ items }) {
  return <Split title="Common questions"><Faqs items={items} /></Split>
}

export function Cta({ title, text, to = '/contact', label = 'Contact us' }) {
  return (
    <section className="bg-blue text-white">
      <div className="wrap flex flex-col items-start justify-between gap-7 py-14 lg:flex-row lg:items-center lg:py-16">
        <div className="max-w-2xl">
          <h2 className="text-white">{title}</h2>
          {text && <p className="mt-2 text-lg">{text}</p>}
        </div>
        <Link to={to} className="btn btn-marigold shrink-0">{label}</Link>
      </div>
    </section>
  )
}

export function Filters({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button key={option} type="button" className="chip" aria-pressed={value === option} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}

export function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(36rem,calc(100%-2rem))] rounded-md border-t-8 border-blue bg-white p-0 text-body backdrop:bg-ink/70"
    >
      <div className="p-6 sm:p-9">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="dialog-title" className="text-2xl">{title}</h2>
          <button type="button" onClick={() => ref.current.close()} aria-label="Close" className="-mr-2 -mt-1 p-2 text-ink hover:text-blue"><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
