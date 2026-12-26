import { Link } from 'react-router-dom'
import { Columns, PageHeader, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { educationData } from '../data/educationData'

const HOW = [
  ['You build things', 'Each program is organized around projects and exercises, not lectures.'],
  ['People review your work', 'Engineers and mentors read your code and tell you how to improve it.'],
  ['You finish with proof', 'You leave with a certificate and work you can show an employer.'],
]

export default function Education() {
  return (
    <>
      <PageHeader title="Education" word="शिक्षा" path="/education" lead="Practical programs in AI and software, from a first line of Python to senior engineering skills.">
        <a href="#enquire" className="btn btn-primary">Ask about a program</a>
        <Link to="/knowledge-hub" className="btn btn-outline">Free learning resources</Link>
      </PageHeader>
      <Section tone="blue" title="How we teach">
        <Columns items={HOW} dark />
      </Section>
      <Section title="Programs">
        <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
          {educationData.map((e) => (
            <li key={e.slug} className="flex flex-col border-t-4 border-blue pt-5">
              <h3 className="text-[1.6rem]"><Link to={`/education/${e.slug}`} className="hover:text-blue hover:underline">{e.title}</Link></h3>
              <p className="mt-2">{e.summary}</p>
              <dl className="mt-4 grid grid-cols-[6rem_minmax(0,1fr)] gap-y-1.5">
                <dt className="font-semibold text-ink">Length</dt><dd>{e.length}</dd>
                <dt className="font-semibold text-ink">Good for</dt><dd>{e.audience[0]}</dd>
              </dl>
            </li>
          ))}
        </ul>
      </Section>
      <EnquirySection title="Ask about a program" text="Tell us your level and goal. We will suggest where to start, with dates and fees." kind="training" subject="Education programs" />
    </>
  )
}
