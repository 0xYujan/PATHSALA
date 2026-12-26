import { PageTop } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'
import { Go } from '../components/Go'
import { useCompany, usePage } from '../lib/content'

export default function Contact() {
  const page = usePage('contact')
  const company = useCompany()
  const social = usePage('company').social.items
  const labels = page.details
  return (
    <>
      <PageTop page={page} path="/contact" />
      <section className="band bg-tint">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <dl className="space-y-7">
            <div className="border-t border-line pt-4">
              <dt className="font-semibold text-ink">{labels.phone}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold"><Go className="text-accent hover:underline" to={`tel:${company.phone}`}>{company.phone}</Go></dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="font-semibold text-ink">{labels.email}</dt>
              <dd className="mt-1"><Go className="link break-words" to={`mailto:${company.email}`}>{company.email}</Go></dd>
              {company.supportEmail && <dd className="mt-1">{labels.support} <Go className="link break-words" to={`mailto:${company.supportEmail}`}>{company.supportEmail}</Go></dd>}
            </div>
            <div className="border-t border-line pt-4">
              <dt className="font-semibold text-ink">{labels.office}</dt>
              <dd className="mt-1">{company.address}</dd>
              {company.map && <dd className="mt-1"><Go className="link" to={company.map}>{labels.map}</Go></dd>}
            </div>
            {social.length > 0 && (
              <div className="border-t border-line pt-4">
                <dt className="font-semibold text-ink">{labels.social}</dt>
                <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                  {social.map((s) => <Go key={s.href} className="link" to={s.href}>{s.label}</Go>)}
                </dd>
              </div>
            )}
          </dl>
          <div className="rounded-md bg-white p-6 sm:p-9">
            <h2 className="mb-6">{page.form.title}</h2>
            <EnquiryForm kind={page.form.form} subject="Contact page" />
          </div>
        </div>
      </section>
    </>
  )
}
