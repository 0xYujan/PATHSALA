import { Columns, Cta, PageHeader, Section, Split } from '../components/ui'
import { plans, team, timeline, values } from '../data/companyData'

export default function About() {
  return (
    <>
      <PageHeader title="About us" nepali="हाम्रो बारेमा" path="/about" lead="We are a team of teachers, engineers and researchers in Kathmandu. We teach technology, build it and study it." />
      <Section tone="pine">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <p className="font-display text-[clamp(1.5rem,1rem+2vw,2.4rem)] font-medium leading-snug">Many technical courses stop before the skills an employer needs. We started A and I Pathshala Global to teach the rest.</p>
          <div className="space-y-4 text-lg">
            <p>We began as a small group of engineers and teachers building a learning platform for students in Nepal. Clients then asked us to build software for them, and a research team followed.</p>
            <p>The three parts help each other. Our trainers work on real projects, and our researchers test their ideas on real problems.</p>
          </div>
        </div>
      </Section>
      <Section title="What we value"><Columns items={values} cols={4} /></Section>
      <Section id="team" tone="tint" title="Team">
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <li key={m.name} className="border-t border-line pt-4">
              <h3 className="text-[1.5rem] leading-tight">{m.name}</h3>
              <p className="mt-1 font-medium text-pine">{m.role}</p>
              <p className="mt-2">{m.text}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Split id="timeline" title="Our story so far">
        <ol className="border-t border-line">
          {timeline.map((t) => (
            <li key={t.year} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-6 border-b border-line py-6">
              <p className="font-display text-3xl font-semibold leading-none text-pine">{t.year}</p>
              <div><h3 className="leading-tight">{t.title}</h3><p className="mt-1">{t.text}</p></div>
            </li>
          ))}
        </ol>
      </Split>
      <Section tone="ink" title="What we want to do next"><Columns items={plans} dark /></Section>
      <Cta title="Come and work with us" text="See open roles, or apply for a 12-week internship." to="/careers" label="See open roles" />
    </>
  )
}
