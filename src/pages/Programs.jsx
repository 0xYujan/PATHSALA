import { Cta, LinkRows, PageTop, Split } from '../components/ui'
import { useList, usePage } from '../lib/content'

export default function Programs() {
  const page = usePage('programs')
  const programs = useList('programs')
  const rows = (group) => programs.filter((p) => p.group === group).map((p) => ({ to: `/programs/${p.slug}`, title: p.title, text: p.summary }))
  return (
    <>
      <PageTop page={page} path="/programs" />
      <Split title={page.join.title} text={page.join.text} tone="tint"><LinkRows items={rows('join')} /></Split>
      <Split title={page.partner.title} text={page.partner.text}><LinkRows items={rows('partner')} /></Split>
      <Cta content={page.cta} />
    </>
  )
}
