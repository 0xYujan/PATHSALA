import { Link } from 'react-router-dom'
import { Columns, PageHeader, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { forecasts, futureSkills } from '../data/visionData'

export default function FutureVision() {
  return (
    <>
      <PageHeader title="Future vision" nepali="भविष्यको दृष्टि" path="/future-vision" lead="Three changes we expect in the next few years, and the skills to learn now. These are our opinions, not predictions to bet on." crumbs={[['/research', 'Research']]} />
      <Section tone="pine">
        <ol>
          {forecasts.map((f) => (
            <li key={f.title} className="grid gap-x-12 gap-y-4 border-t border-white/30 py-9 last:pb-0 lg:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1.2fr)]">
              <p className="font-display text-3xl font-semibold leading-tight text-sky">{f.when}</p>
              <h2 className="text-white">{f.title}</h2>
              <div>
                <p className="text-lg">{f.text}</p>
                <p className="mt-3 text-mist"><b className="font-semibold text-white">Learn:</b> {f.skills}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Skills worth building" text="We are adding these to our courses.">
        <Columns items={futureSkills} cols={4} />
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/education" className="btn btn-primary">See our programs</Link>
          <Link to="/knowledge-hub" className="btn btn-outline">Start with free resources</Link>
        </div>
      </Section>
      <EnquirySection title="Plan ahead with us" text="We advise companies and universities on what to teach and what to build next." kind="consulting" subject="Future planning" />
    </>
  )
}
