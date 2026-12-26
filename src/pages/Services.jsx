import { Columns, Cta, LinkRows, PageHeader, Section, Split } from '../components/ui'
import { sectors, serviceGroups, servicesData } from '../data/servicesData'

export default function Services() {
  return (
    <>
      <PageHeader title="Services" nepali="सेवाहरू" path="/services" lead="AI, software, training and marketing from one team. Choose a service to see what you get and how we work." />
      <div className="border-t border-line">
        {serviceGroups.map((group, i) => (
          <Split key={group.id} id={group.id} title={group.title} text={group.text} tone={i % 2 ? 'white' : 'tint'}>
            <LinkRows items={servicesData.filter((s) => s.group === group.id).map((s) => ({ to: `/services/${s.slug}`, title: s.title, text: s.summary }))} />
          </Split>
        ))}
      </div>
      <Section tone="ink" title="Who we work with">
        <Columns items={sectors} dark />
      </Section>
      <Cta title="Not sure which service fits?" text="Describe the problem and we will suggest the simplest way to solve it." />
    </>
  )
}
