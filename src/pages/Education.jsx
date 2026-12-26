import { Link } from 'react-router-dom'
import { Columns, PageTop, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { useList, usePage } from '../lib/content'

export default function Education() {
  const page = usePage('education')
  const programs = useList('education')
  return (
    <>
      <PageTop page={page} path="/education" />
      {page.how.items.length > 0 && <Section tone="accent" title={page.how.title}><Columns items={page.how.items} dark /></Section>}
      {programs.length > 0 && (
        <Section title={page.programs.title}>
          <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
            {programs.map((e) => (
              <li key={e.id} className="flex flex-col border-t border-line pt-5">
                <h3 className="text-[1.6rem]"><Link to={`/education/${e.slug}`} className="hover:text-accent hover:underline">{e.title}</Link></h3>
                <p className="mt-2">{e.summary}</p>
                <dl className="mt-4 grid grid-cols-[6rem_minmax(0,1fr)] gap-y-1.5">
                  <dt className="font-semibold text-ink">{page.programs.lengthLabel}</dt><dd>{e.length}</dd>
                  <dt className="font-semibold text-ink">{page.programs.audienceLabel}</dt><dd>{e.audience[0]}</dd>
                </dl>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <EnquirySection title={page.enquiry.title} text={page.enquiry.text} kind={page.enquiry.form} subject="Education programs" />
    </>
  )
}
