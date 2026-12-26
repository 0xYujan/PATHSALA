import { PageHeader } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'
import { site } from '../data/site'

export default function Contact() {
  return (
    <>
      <PageHeader title="Contact us" nepali="सम्पर्क गर्नुहोस्" path="/contact" lead={`Ask about a course, a project or a partnership. ${site.replyTime}`} />
      <section className="band bg-tint">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <dl className="space-y-7">
            <div className="border-t border-line pt-4">
              <dt className="font-semibold text-ink">Phone</dt>
              <dd className="mt-1 font-display text-2xl font-semibold"><a className="text-pine hover:underline" href={site.phoneHref}>{site.phone}</a></dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="font-semibold text-ink">Email</dt>
              <dd className="mt-1"><a className="link break-words" href={`mailto:${site.email}`}>{site.email}</a></dd>
              <dd className="mt-1">Existing clients: <a className="link break-words" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a></dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="font-semibold text-ink">Office</dt>
              <dd className="mt-1">{site.address}</dd>
              <dd className="mt-1"><a className="link" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=Dhumbarahi%2C%20Kathmandu%2C%20Nepal">Find Dhumbarahi on Google Maps</a></dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="font-semibold text-ink">Social</dt>
              <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                {site.social.map((s) => <a key={s.label} className="link" href={s.href} target="_blank" rel="noreferrer">{s.label}</a>)}
              </dd>
            </div>
          </dl>
          <div className="rounded-md bg-white p-6 sm:p-9">
            <h2 className="mb-6">Send a message</h2>
            <EnquiryForm subject="Contact page" />
          </div>
        </div>
      </section>
    </>
  )
}
