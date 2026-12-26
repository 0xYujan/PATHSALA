import { PageTop, Picture, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { Action } from '../components/Go'
import { useList, usePage } from '../lib/content'
import { formatDays, today } from '../lib/format'

function EventList({ events }) {
  return (
    <ol className="border-t border-line">
      {events.map((e) => (
        <li key={e.id} className="grid gap-x-10 gap-y-2 border-b border-line py-8 md:grid-cols-[14rem_minmax(0,1fr)]">
          <div>
            <time dateTime={e.start} className="block font-display text-2xl font-semibold leading-tight text-accent">{formatDays(e.start, e.end)}</time>
            <p className="mt-1">{e.type}</p>
          </div>
          <div>
            <h3 className="text-[1.5rem]">{e.title}</h3>
            <p className="mt-2 max-w-[65ch]">{e.text}</p>
            <p className="mt-2 text-ink">{e.location}</p>
            <Action button={e.link} className="link mt-3 inline-block" />
            <Picture image={e.image} className="mt-5 max-h-96 w-full max-w-2xl rounded-md object-cover" />
          </div>
        </li>
      ))}
    </ol>
  )
}

export default function Events() {
  const page = usePage('events')
  const events = useList('events')
  const now = today()
  const upcoming = events.filter((e) => (e.end || e.start) >= now).reverse()
  const past = events.filter((e) => (e.end || e.start) < now)
  return (
    <>
      <PageTop page={page} path="/events" />
      {upcoming.length > 0 ? (
        <Section title={page.upcoming.title}><EventList events={upcoming} /></Section>
      ) : (
        <Section tone="accent" className="!py-12">
          <p className="font-display text-[clamp(1.35rem,1rem+1.4vw,1.9rem)] leading-snug">{page.upcoming.empty}</p>
        </Section>
      )}
      {past.length > 0 && <Section title={page.past.title} tone={upcoming.length > 0 ? 'tint' : 'white'}><EventList events={past} /></Section>}
      <EnquirySection title={page.enquiry.title} text={page.enquiry.text} kind={page.enquiry.form} subject="Event updates" />
    </>
  )
}
