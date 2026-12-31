import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, X } from 'lucide-react'
import { mediaUrl } from '../lib/api'
import { useLabels } from '../lib/content'
import { Action } from './Go'
import { Inline } from './Markdown'
import { Hills } from './Scene'
import SEOHead from './SEOHead'

// Top of every inner page. `nepali` is the same title in Nepali.
export function PageHeader({ title, nepali, lead, path, crumbs = [], seo, description, image, children }) {
  return (
    <>
      <SEOHead title={title} seoTitle={seo?.title} description={seo?.description || description || lead} path={path} crumbs={crumbs} image={image} />
      <div className="relative overflow-hidden bg-sky pb-20 lg:pb-24">
        <Hills />
        <div className="wrap relative pb-8 pt-10 lg:pt-14">
          {crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-3">
              {crumbs.map(([to, label]) => (
                <Link key={to} to={to} className="link">{label}</Link>
              ))}
            </nav>
          )}
          <h1 className="max-w-[24ch]">{title}</h1>
          {nepali && <p lang="ne" className="nepali mt-1 text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] text-brand">{nepali}</p>}
          {lead && <p className="lead mt-4 text-ink">{lead}</p>}
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </>
  )
}

// The same, filled from a page in the admin panel.
export function PageTop({ page, path, crumbs }) {
  const { title, nepali, lead, primary, secondary } = page.header
  return (
    <PageHeader title={title} nepali={nepali} lead={lead} path={path} crumbs={crumbs} seo={page.seo}>
      {(primary || secondary) && <><Action button={primary} /><Action button={secondary} className="btn btn-outline" /></>}
    </PageHeader>
  )
}

export function Picture({ image, className = '' }) {
  return image ? <img src={mediaUrl(image.src)} alt={image.alt} loading="lazy" className={className} /> : null
}

export function Section({ id, title, text, tone = 'white', children, className = '' }) {
  const tones = { white: '', tint: 'bg-tint', accent: 'bg-accent text-mist', ink: 'bg-ink text-mist' }
  const dark = tone === 'accent' || tone === 'ink'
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

export function Columns({ items, cols = 3, dark = false }) {
  const grid = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[cols]
  return (
    <ul className={`grid gap-x-10 gap-y-9 ${grid}`}>
      {items.map(({ title, text }) => (
        <li key={title} className={`border-t pt-4 ${dark ? 'border-white/30' : 'border-line'}`}>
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
              <span className="font-display text-[1.3125rem] font-semibold leading-snug text-ink group-hover:text-accent">{title}</span>
              <span>{text}{note && <span className="block text-ink">{note}</span>}</span>
            </span>
            <ArrowRight aria-hidden="true" className="text-accent transition-transform group-hover:translate-x-1" />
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
          <Check size={22} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function Steps({ items }) {
  return (
    <ol>
      {items.map(({ title, text }, i) => (
        <li key={title} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-5 pb-8 last:pb-0">
          {i < items.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[1.3125rem] top-11 w-0.5 bg-line" />}
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-display text-lg font-semibold text-white">{i + 1}</span>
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
      {items.map(({ question, answer }) => (
        <details key={question} className="border-b border-line">
          <summary className="flex min-h-16 items-center justify-between gap-6 py-4 font-display text-xl font-semibold leading-snug text-ink hover:text-accent">
            {question}
            <ChevronDown aria-hidden="true" className="turn shrink-0 text-accent" />
          </summary>
          <p className="max-w-[65ch] pb-6"><Inline text={answer} /></p>
        </details>
      ))}
    </div>
  )
}

export function FaqSection({ items, title, line = false }) {
  const labels = useLabels()
  if (!items.length) return null
  return <div className={line ? 'border-t border-line' : ''}><Split title={title || labels.general.faqs}><Faqs items={items} /></Split></div>
}

export function Cta({ content: { title, text, button } }) {
  return (
    <section className="bg-brand text-white">
      <div className="wrap flex flex-col items-start justify-between gap-7 py-14 lg:flex-row lg:items-center lg:py-16">
        <div className="max-w-2xl">
          <h2 className="text-white">{title}</h2>
          {text && <p className="mt-2 text-lg">{text}</p>}
        </div>
        <Action button={button} className="btn btn-marigold shrink-0" />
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
  const labels = useLabels()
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
      className="m-auto w-[min(36rem,calc(100%-2rem))] rounded-md bg-white p-0 text-body backdrop:bg-ink/70"
    >
      <div className="p-6 sm:p-9">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="dialog-title" className="text-2xl">{title}</h2>
          <button type="button" onClick={() => ref.current.close()} aria-label={labels.general.close} className="-mr-2 -mt-1 p-2 text-ink hover:text-accent"><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
