import { Columns, Cta, PageTop, Picture, Section, Split } from '../components/ui'
import { Paragraphs } from '../components/Markdown'
import { useList, usePage } from '../lib/content'

export default function About() {
  const page = usePage('about')
  const team = useList('team')
  const timeline = useList('timeline')
  return (
    <>
      <PageTop page={page} path="/about" />
      <Section tone="accent">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <p className="font-display text-[clamp(1.5rem,1rem+2vw,2.4rem)] font-medium leading-snug">{page.intro.statement}</p>
          <div className="space-y-4 text-lg"><Paragraphs text={page.intro.text} className="" /></div>
        </div>
      </Section>
      {page.values.items.length > 0 && <Section title={page.values.title}><Columns items={page.values.items} cols={4} /></Section>}
      {team.length > 0 && (
        <Section id="team" tone="tint" title={page.team.title}>
          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m) => (
              <li key={m.id} className="border-t border-line pt-4">
                <Picture image={m.photo} className="mb-4 aspect-square w-full rounded-md object-cover" />
                <h3 className="text-[1.5rem] leading-tight">{m.title}</h3>
                <p className="mt-1 font-medium text-accent">{m.role}</p>
                <p className="mt-2">{m.text}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {timeline.length > 0 && (
        <Split id="timeline" title={page.timeline.title}>
          <ol className="border-t border-line">
            {timeline.map((t) => (
              <li key={t.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-6 border-b border-line py-6">
                <p className="font-display text-3xl font-semibold leading-none text-accent">{t.year}</p>
                <div><h3 className="leading-tight">{t.title}</h3><p className="mt-1">{t.text}</p></div>
              </li>
            ))}
          </ol>
        </Split>
      )}
      {page.plans.items.length > 0 && <Section tone="ink" title={page.plans.title}><Columns items={page.plans.items} dark /></Section>}
      <Cta content={page.cta} />
    </>
  )
}
