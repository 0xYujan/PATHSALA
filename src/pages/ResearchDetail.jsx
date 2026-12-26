import { useParams } from 'react-router-dom'
import { FaqSection, LinkRows, PageHeader, Section, Split } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import PaperList from '../components/PaperList'
import { papers, researchData } from '../data/researchData'
import NotFound from './NotFound'

const WORDS = { 'ai-research': 'भाषा', 'blockchain-research': 'पहिचान', 'digital-transformation-research': 'परिवर्तन' }

export default function ResearchDetail() {
  const { slug } = useParams()
  const area = researchData.find((r) => r.slug === slug)
  if (!area) return <NotFound what="research area" to="/research" label="See all research" />
  const areaPapers = papers.filter((p) => area.papers.includes(p.slug))

  return (
    <>
      <PageHeader title={area.title} lead={area.intro} word={WORDS[slug]} path={`/research/${slug}`} description={area.summary} crumbs={[['/research', 'Research']]}>
        <a href="#enquire" className="btn btn-primary">Work with us on this</a>
      </PageHeader>
      <div className="border-t border-line"><Split title="Current and recent projects">
        <ul className="border-t border-line">
          {area.projects.map(([name, text, status]) => (
            <li key={name} className="grid gap-x-8 gap-y-1 border-b border-line py-6 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <div><h3>{name}</h3><p className="mt-1">{text}</p></div>
              <p className="font-semibold text-blue sm:text-right">{status}</p>
            </li>
          ))}
        </ul>
      </Split></div>
      {areaPapers.length > 0 && (
        <Section tone="tint" title="Papers and working notes"><PaperList papers={areaPapers} /></Section>
      )}
      <FaqSection items={area.faqs} />
      <EnquirySection title="Work with us on this" text="Tell us about your research or the problem you want studied." kind="research" subject={area.title} />
      <Section title="Other research">
        <LinkRows items={researchData.filter((r) => r.slug !== slug).map((r) => ({ to: `/research/${r.slug}`, title: r.title, text: r.summary }))} />
      </Section>
    </>
  )
}
