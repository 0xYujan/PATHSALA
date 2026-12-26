import { useParams } from 'react-router-dom'
import { FaqSection, LinkRows, PageHeader, Section, Split } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import PaperList from '../components/PaperList'
import { useList, usePage } from '../lib/content'
import NotFound from './NotFound'

export default function ResearchDetail() {
  const { slug } = useParams()
  const { header, detail } = usePage('research')
  const areas = useList('researchAreas')
  const papers = useList('papers')
  const area = areas.find((r) => r.slug === slug)
  if (!area) return <NotFound />
  const areaPapers = papers.filter((p) => area.papers.includes(p.slug))
  const others = areas.filter((r) => r.slug !== slug)

  return (
    <>
      <PageHeader title={area.title} lead={area.intro} nepali={area.nepali} path={`/research/${slug}`} description={area.summary} crumbs={[['/research', header.title]]}>
        <a href="#enquire" className="btn btn-primary">{detail.button}</a>
      </PageHeader>
      <Split title={detail.projectsTitle}>
        <ul className="border-t border-line">
          {area.projects.map(({ title, text, status }) => (
            <li key={title} className="grid gap-x-8 gap-y-1 border-b border-line py-6 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <div><h3>{title}</h3><p className="mt-1">{text}</p></div>
              <p className="font-semibold text-accent sm:text-right">{status}</p>
            </li>
          ))}
        </ul>
      </Split>
      {areaPapers.length > 0 && (
        <Section tone="tint" title={detail.papersTitle}><PaperList papers={areaPapers} /></Section>
      )}
      <FaqSection items={area.faqs} />
      <EnquirySection title={detail.formTitle} text={detail.formText} kind={area.form} subject={area.title} />
      {others.length > 0 && (
        <Section title={detail.otherTitle}>
          <LinkRows items={others.map((r) => ({ to: `/research/${r.slug}`, title: r.title, text: r.summary }))} />
        </Section>
      )}
    </>
  )
}
