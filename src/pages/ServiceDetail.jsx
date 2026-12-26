import { useParams } from 'react-router-dom'
import { Checks, FaqSection, LinkRows, PageHeader, Section, Split, Steps } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { serviceGroups, servicesData } from '../data/servicesData'
import NotFound from './NotFound'

const WORDS = { ai: 'प्रविधि', software: 'प्रविधि', education: 'शिक्षा', marketing: 'बजार' }

export default function ServiceDetail() {
  const { slug } = useParams()
  const service = servicesData.find((s) => s.slug === slug)
  if (!service) return <NotFound what="service" to="/services" label="See all services" />

  const group = serviceGroups.find((g) => g.id === service.group)
  const related = servicesData.filter((s) => s.group === service.group && s.slug !== slug)
  const word = slug === 'nepali-language-classes' ? 'नेपाली' : WORDS[service.group]

  return (
    <>
      <PageHeader title={service.title} lead={service.summary} word={word} path={`/services/${slug}`} crumbs={[['/services', 'Services']]}>
        <a href="#enquire" className="btn btn-primary">Ask about this service</a>
      </PageHeader>
      <Section tone="blue" className="!py-14">
        <p className="max-w-4xl font-display text-[clamp(1.35rem,1rem+1.4vw,1.9rem)] leading-snug">{service.intro}</p>
      </Section>
      <Split
        title="What you get"
        aside={service.tools.length > 0 && (
          <div className="mt-8 hidden lg:block">
            <h3 className="text-lg">Tools we use</h3>
            <p className="mt-1 max-w-xs">{service.tools.join(', ')}</p>
          </div>
        )}
      >
        <div className="text-lg"><Checks items={service.gets} /></div>
        {service.tools.length > 0 && <p className="mt-8 lg:hidden"><b className="font-semibold text-ink">Tools we use:</b> {service.tools.join(', ')}</p>}
      </Split>
      <Split title="How it works" tone="tint"><Steps items={service.steps} /></Split>
      <FaqSection items={service.faqs} />
      <EnquirySection title="Tell us what you need" text="A few details are enough. We will reply with questions or a suggested next step." kind={service.form} subject={service.title} />
      <Section title={`More in ${group.title === 'Artificial intelligence' ? 'AI' : group.title.toLowerCase()}`}>
        <LinkRows items={related.map((s) => ({ to: `/services/${s.slug}`, title: s.title, text: s.summary }))} />
      </Section>
    </>
  )
}
