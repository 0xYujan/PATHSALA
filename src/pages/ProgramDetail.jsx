import { useParams } from 'react-router-dom'
import { Columns, FaqSection, PageHeader, Section, Split, Steps } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { useList, usePage } from '../lib/content'
import NotFound from './NotFound'

export default function ProgramDetail() {
  const { slug } = useParams()
  const { header, detail } = usePage('programs')
  const program = useList('programs').find((p) => p.slug === slug)
  if (!program) return <NotFound />

  return (
    <>
      <PageHeader title={program.title} lead={program.intro} nepali={program.nepali} path={`/programs/${slug}`} description={program.summary} crumbs={[['/programs', header.title]]}>
        <a href="#enquire" className="btn btn-primary">{program.formTitle}</a>
      </PageHeader>
      <Section tone="accent" title={program.offersTitle}>
        <Columns items={program.offers} cols={program.offers.length % 3 === 0 ? 3 : 2} dark />
      </Section>
      <Split title={detail.stepsTitle}><Steps items={program.steps} /></Split>
      <FaqSection items={program.faqs} line />
      <EnquirySection title={program.formTitle} kind={program.form} subject={program.title} />
    </>
  )
}
