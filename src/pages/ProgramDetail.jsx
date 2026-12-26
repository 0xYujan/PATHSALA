import { useParams } from 'react-router-dom'
import { Columns, FaqSection, PageHeader, Section, Split, Steps } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { programsData } from '../data/programsData'
import NotFound from './NotFound'

const WORDS = { 'startup-incubation': 'सुरुवात', 'internship-programs': 'इन्टर्नसिप', 'innovation-hub': 'नवप्रवर्तन', 'community-programs': 'समुदाय', 'student-success-stories': 'कथा' }
const FORM_TITLES = { startup: 'Apply', internship: 'Apply for an internship', story: 'Share your story', partner: 'Start a conversation' }

export default function ProgramDetail() {
  const { slug } = useParams()
  const program = programsData.find((p) => p.slug === slug)
  if (!program) return <NotFound what="program" to="/programs" label="See all programs" />
  const formTitle = FORM_TITLES[program.form]

  return (
    <>
      <PageHeader title={program.title} lead={program.intro} word={WORDS[slug] || 'साझेदारी'} path={`/programs/${slug}`} description={program.summary} crumbs={[['/programs', 'Programs']]}>
        <a href="#enquire" className="btn btn-primary">{formTitle}</a>
      </PageHeader>
      <Section tone="blue" title={program.form === 'story' ? 'What we would love to hear' : 'What we offer'}>
        <Columns items={program.offers} cols={program.offers.length === 3 ? 3 : 2} dark />
      </Section>
      <Split title="How it works"><Steps items={program.steps} /></Split>
      <div className="border-t border-line"><FaqSection items={program.faqs} /></div>
      <EnquirySection title={formTitle} kind={program.form} subject={program.title} />
    </>
  )
}
