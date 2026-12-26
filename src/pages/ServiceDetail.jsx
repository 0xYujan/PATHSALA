import { useParams } from 'react-router-dom'
import { Checks, FaqSection, LinkRows, PageHeader, Section, Split, Steps } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { useList, usePage } from '../lib/content'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const { slug } = useParams()
  const { header, detail } = usePage('services')
  const services = useList('services')
  const service = services.find((s) => s.slug === slug)
  if (!service) return <NotFound />
  const related = services.filter((s) => s.group === service.group && s.slug !== slug)

  return (
    <>
      <PageHeader title={service.title} lead={service.summary} nepali={service.nepali} path={`/services/${slug}`} crumbs={[['/services', header.title]]}>
        <a href="#enquire" className="btn btn-primary">{detail.button}</a>
      </PageHeader>
      <Section tone="accent" className="!py-14">
        <p className="max-w-4xl font-display text-[clamp(1.35rem,1rem+1.4vw,1.9rem)] leading-snug">{service.intro}</p>
      </Section>
      <Split
        title={detail.getsTitle}
        aside={service.tools.length > 0 && (
          <div className="mt-8 hidden lg:block">
            <h3 className="text-lg">{detail.toolsTitle}</h3>
            <p className="mt-1 max-w-xs">{service.tools.join(', ')}</p>
          </div>
        )}
      >
        <div className="text-lg"><Checks items={service.gets} /></div>
        {service.tools.length > 0 && <p className="mt-8 lg:hidden"><b className="font-semibold text-ink">{detail.toolsTitle}:</b> {service.tools.join(', ')}</p>}
      </Split>
      <Split title={detail.stepsTitle} tone="tint"><Steps items={service.steps} /></Split>
      <FaqSection items={service.faqs} />
      <EnquirySection title={detail.formTitle} text={detail.formText} kind={service.form} subject={service.title} />
      {related.length > 0 && (
        <Section title={detail.relatedTitle}>
          <LinkRows items={related.map((s) => ({ to: `/services/${s.slug}`, title: s.title, text: s.summary }))} />
        </Section>
      )}
    </>
  )
}
