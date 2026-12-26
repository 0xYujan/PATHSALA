import { Columns, PageTop, Section } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { Action } from '../components/Go'
import { useList, usePage } from '../lib/content'

export default function FutureVision() {
  const page = usePage('futureVision')
  const forecasts = useList('forecasts')
  const crumbs = [['/research', usePage('research').header.title]]
  return (
    <>
      <PageTop page={page} path="/future-vision" crumbs={crumbs} />
      {forecasts.length > 0 && (
        <Section tone="accent">
          <ol>
            {forecasts.map((f) => (
              <li key={f.id} className="grid gap-x-12 gap-y-4 border-t border-white/30 py-9 last:pb-0 lg:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1.2fr)]">
                <p className="font-display text-3xl font-semibold leading-tight text-sky">{f.when}</p>
                <h2 className="text-white">{f.title}</h2>
                <div>
                  <p className="text-lg">{f.text}</p>
                  {f.skills && <p className="mt-3 text-mist"><b className="font-semibold text-white">{page.forecasts.skillsLabel}</b> {f.skills}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}
      <Section title={page.skills.title} text={page.skills.text}>
        <Columns items={page.skills.items} cols={4} />
        <div className="mt-10 flex flex-wrap gap-3">
          <Action button={page.skills.primary} />
          <Action button={page.skills.secondary} className="btn btn-outline" />
        </div>
      </Section>
      <EnquirySection title={page.enquiry.title} text={page.enquiry.text} kind={page.enquiry.form} subject="Future planning" />
    </>
  )
}
