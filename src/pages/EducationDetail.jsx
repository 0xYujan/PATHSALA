import { useParams } from 'react-router-dom'
import { Checks, FaqSection, PageHeader, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { educationData } from '../data/educationData'
import NotFound from './NotFound'

export default function EducationDetail() {
  const { slug } = useParams()
  const program = educationData.find((e) => e.slug === slug)
  if (!program) return <NotFound what="program" to="/education" label="See all programs" />

  return (
    <>
      <PageHeader title={program.title} lead={program.intro} nepali={program.nepali} path={`/education/${slug}`} description={program.summary} crumbs={[['/education', 'Education']]}>
        <a href="#enquire" className="btn btn-primary">Ask about this program</a>
      </PageHeader>

      <section className="bg-pine text-white">
        <dl className="wrap grid gap-x-12 gap-y-8 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="border-t border-white/30 pt-4">
            <dt className="text-lg text-mist">Length</dt>
            <dd className="mt-1 font-display text-2xl font-semibold leading-snug">{program.length}</dd>
          </div>
          <div className="border-t border-white/30 pt-4">
            <dt className="text-lg text-mist">You finish with</dt>
            <dd className="mt-1">
              <span className="block font-display text-2xl font-semibold leading-snug">{program.certificate}</span>
              <span className="mt-1 block">{program.certificateText}</span>
            </dd>
          </div>
        </dl>
      </section>

      <Section title="What you will learn">
        <ol className={`grid gap-x-10 gap-y-10 md:grid-cols-2 ${program.curriculum.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
          {program.curriculum.map(([title, topics]) => (
            <li key={title} className="border-t border-line pt-4">
              <h3>{title}</h3>
              <ul className="mt-3">
                {topics.map((t) => <li key={t} className="border-b border-line py-2.5">{t}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="tint">
        <div className="grid gap-12 md:grid-cols-2">
          <div><h2 className="mb-6">Who it is for</h2><Checks items={program.audience} /></div>
          <div><h2 className="mb-6">Roles it prepares you for</h2><Checks items={program.careers} /></div>
        </div>
      </Section>

      <FaqSection items={program.faqs} />
      <EnquirySection title="Ask about this program" text="We will reply with the next start date, the fee and anything you need to prepare." kind="program" subject={program.title} />
    </>
  )
}
