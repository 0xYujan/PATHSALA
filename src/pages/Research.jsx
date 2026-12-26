import { LinkRows, PageTop, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import PaperList from '../components/PaperList'
import { useList, usePage } from '../lib/content'

export default function Research() {
  const page = usePage('research')
  const areas = useList('researchAreas')
  const labs = useList('labs')
  const papers = useList('papers')
  return (
    <>
      <PageTop page={page} path="/research" />
      {areas.length > 0 && (
        <Section tone="tint" title={page.areas.title}>
          <LinkRows items={areas.map((r) => ({ to: `/research/${r.slug}`, title: r.title, text: r.summary }))} />
        </Section>
      )}
      {labs.length > 0 && (
        <Section id="labs" title={page.labs.title}>
          <ul className="grid gap-x-10 gap-y-10 md:grid-cols-3">
            {labs.map((lab) => (
              <li key={lab.id} className="flex flex-col border-t border-line pt-4">
                <h3>{lab.title}</h3>
                <p className="mt-2">{lab.text}</p>
                {lab.lead && <p className="mt-3 text-ink">{page.labs.leadLabel} {lab.lead}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {papers.length > 0 && (
        <Section tone="tint" title={page.papers.title} text={page.papers.text}><PaperList papers={papers} /></Section>
      )}
      {page.study.items.length > 0 && <Section title={page.study.title}><LinkRows items={page.study.items} /></Section>}
      <EnquirySection title={page.enquiry.title} text={page.enquiry.text} kind={page.enquiry.form} subject="Research collaboration" />
    </>
  )
}
