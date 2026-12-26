import { useState } from 'react'
import { Checks, Dialog, PageTop, Section, Split } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'
import { Action } from '../components/Go'
import { useList, usePage } from '../lib/content'

export default function Careers() {
  const page = usePage('careers')
  const jobs = useList('jobs')
  const [job, setJob] = useState(null)
  return (
    <>
      <PageTop page={page} path="/careers" />
      <Section tone="tint" title={page.roles.title}>
        {jobs.length === 0 ? <p className="lead">{page.roles.empty}</p> : (
          <ul className="border-t border-line">
            {jobs.map((j) => (
              <li key={j.id} className="grid gap-x-12 gap-y-5 border-b border-line py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]">
                <div>
                  <h3 className="text-[1.6rem] leading-tight">{j.title}</h3>
                  <p className="mt-2 text-ink">{j.type}. {j.place}.</p>
                  <p>{j.team}</p>
                </div>
                <Checks items={j.needs} />
                <div><button type="button" className="btn btn-primary" onClick={() => setJob(j)} aria-label={`${page.roles.button}: ${j.title}`}>{page.roles.button}</button></div>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Split title={page.internships.title} text={page.internships.text}>
        <Checks items={page.internships.items} />
        <Action button={page.internships.button} className="btn btn-outline mt-8" />
      </Split>
      {job && (
        <Dialog title={job.title} onClose={() => setJob(null)}>
          <p className="mb-6">{job.type}. {job.place}.</p>
          <EnquiryForm kind={page.roles.form} subject={`Job application: ${job.title}`} />
        </Dialog>
      )}
    </>
  )
}
