import { PageHeader, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { events } from '../data/communityData'

export default function Events() {
  return (
    <>
      <PageHeader title="Events" nepali="कार्यशाला र गोष्ठी" path="/events" lead="Workshops, hackathons and research talks in Kathmandu and online.">
        <a href="#enquire" className="btn btn-primary">Hear about the next one</a>
      </PageHeader>
      <Section tone="pine" className="!py-12">
        <p className="font-display text-[clamp(1.35rem,1rem+1.4vw,1.9rem)] leading-snug">No public event is scheduled right now. Leave your email and we will tell you when the next date is set.</p>
      </Section>
      <Section title="Past events">
        <ol className="border-t border-line">
          {events.map((e) => (
            <li key={e.title} className="grid gap-x-10 gap-y-2 border-b border-line py-8 md:grid-cols-[14rem_minmax(0,1fr)]">
              <div>
                <time dateTime={e.date} className="block font-display text-2xl font-semibold leading-tight text-pine">{e.dateLabel}</time>
                <p className="mt-1">{e.type}</p>
              </div>
              <div>
                <h3 className="text-[1.5rem]">{e.title}</h3>
                <p className="mt-2 max-w-[65ch]">{e.text}</p>
                <p className="mt-2 text-ink">{e.location}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <EnquirySection title="Hear about the next event" text="We only write when there is a date to share." kind="event" subject="Event updates" />
    </>
  )
}
