import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Checks, Dialog, PageHeader, Section, Split } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'
import { jobs } from '../data/communityData'

export default function Careers() {
  const [job, setJob] = useState(null)
  return (
    <>
      <PageHeader title="Careers" nepali="रोजगारीका अवसर" path="/careers" lead="Join a small team of engineers, researchers and teachers working on AI, software and Nepali language technology." />
      <Section tone="tint" title="Open roles">
        <ul className="border-t border-line">
          {jobs.map((j) => (
            <li key={j.title} className="grid gap-x-12 gap-y-5 border-b border-line py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]">
              <div>
                <h3 className="text-[1.6rem] leading-tight">{j.title}</h3>
                <p className="mt-2 text-ink">{j.type}. {j.place}.</p>
                <p>{j.team}</p>
              </div>
              <Checks items={j.needs} />
              <div><button type="button" className="btn btn-primary" onClick={() => setJob(j)} aria-label={`Apply for ${j.title}`}>Apply</button></div>
            </li>
          ))}
        </ul>
      </Section>
      <Split title="Internships" text="12 weeks on real projects, for students and recent graduates.">
        <Checks items={['Work on active projects with a mentor', 'Code review every week', 'Help with your portfolio and career plans', 'A reference letter at the end']} />
        <Link to="/programs/internship-programs" className="btn btn-outline mt-8">About internships</Link>
      </Split>
      {job && (
        <Dialog title={job.title} onClose={() => setJob(null)}>
          <p className="mb-6">{job.type}. {job.place}.</p>
          <EnquiryForm kind="job" subject={`Job application: ${job.title}`} />
        </Dialog>
      )}
    </>
  )
}
