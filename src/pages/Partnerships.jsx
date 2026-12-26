import { Checks, PageTop, Section, Split } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { Go } from '../components/Go'
import { useList, usePage } from '../lib/content'

export default function Partnerships() {
  const page = usePage('partnerships')
  const partners = useList('partnerships')
  return (
    <>
      <PageTop page={page} path="/partnerships" />
      {partners.length > 0 && (
        <Section tone="tint" title={page.partners.title}>
          <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
            {partners.map((p) => (
              <li key={p.id} className="border-t border-line pt-5">
                <h3 className="text-[1.6rem]">{p.title}</h3>
                <p className="mt-2">{p.text}</p>
                <p className="mt-3 text-ink">{p.how}</p>
                <Go to={p.to} className="link mt-3 inline-block" aria-label={`${page.partners.link}: ${p.title}`}>{page.partners.link}</Go>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Split title={page.benefits.title}><div className="text-lg"><Checks items={page.benefits.items} /></div></Split>
      <EnquirySection title={page.enquiry.title} text={page.enquiry.text} kind={page.enquiry.form} subject="Partnership" />
    </>
  )
}
