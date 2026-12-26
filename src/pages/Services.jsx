import { Columns, Cta, LinkRows, PageTop, Section, Split } from '../components/ui'
import { useList, usePage } from '../lib/content'

export default function Services() {
  const page = usePage('services')
  const services = useList('services')
  const groups = useList('serviceGroups')
    .map((g) => ({ ...g, services: services.filter((s) => s.group === g.slug) }))
    .filter((g) => g.services.length > 0)
  return (
    <>
      <PageTop page={page} path="/services" />
      {groups.map((group, i) => (
        <Split key={group.slug} id={group.slug} title={group.title} text={group.text} tone={i % 2 ? 'white' : 'tint'}>
          <LinkRows items={group.services.map((s) => ({ to: `/services/${s.slug}`, title: s.title, text: s.summary }))} />
        </Split>
      ))}
      {page.clients.items.length > 0 && <Section tone="ink" title={page.clients.title}><Columns items={page.clients.items} dark /></Section>}
      <Cta content={page.cta} />
    </>
  )
}
