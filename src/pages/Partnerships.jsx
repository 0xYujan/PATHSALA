import { Link } from 'react-router-dom'
import { Checks, PageHeader, Section, Split } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { partnerships } from '../data/communityData'

const BENEFITS = [
  'Time on our GPU servers for approved projects',
  'Help collecting and cleaning Nepali and regional language data',
  'Introductions to our graduates and interns when you are hiring',
  'An agreement written around your own data and privacy rules',
]

export default function Partnerships() {
  return (
    <>
      <PageHeader title="Partnerships" nepali="साझेदारी" path="/partnerships" lead="We work with universities, NGOs, companies and government on training, research and software.">
        <a href="#enquire" className="btn btn-primary">Propose a partnership</a>
      </PageHeader>
      <Section tone="tint" title="Who we partner with">
        <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
          {partnerships.map((p) => (
            <li key={p.sector} className="border-t border-line pt-5">
              <h3 className="text-[1.6rem]">{p.sector}</h3>
              <p className="mt-2">{p.text}</p>
              <p className="mt-3 text-ink">{p.how}</p>
              <Link to={p.to} className="link mt-3 inline-block" aria-label={`More for ${p.sector.toLowerCase()}`}>Find out more</Link>
            </li>
          ))}
        </ul>
      </Section>
      <Split title="What partners get"><div className="text-lg"><Checks items={BENEFITS} /></div></Split>
      <EnquirySection title="Propose a partnership" text="Tell us about your organization and what you would like to do. We will arrange a video call." kind="partner" subject="Partnership" />
    </>
  )
}
