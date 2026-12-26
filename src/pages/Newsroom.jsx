import { Link } from 'react-router-dom'
import { PageHeader, Section, Split } from '../components/ui'
import { press } from '../data/communityData'
import { site } from '../data/site'

export default function Newsroom() {
  return (
    <>
      <PageHeader title="News" nepali="समाचार" path="/newsroom" lead="Announcements from A and I Pathshala Global." />
      <Section tone="tint">
        <div className="border-t border-line">
          {press.map((item) => (
            <article key={item.title} className="grid gap-x-10 gap-y-3 border-b border-line py-10 md:grid-cols-[14rem_minmax(0,1fr)]">
              <div>
                <p className="font-display text-2xl font-semibold leading-tight text-pine">{item.date}</p>
                <p className="mt-1">{item.category}</p>
              </div>
              <div className="max-w-[65ch]">
                <h2 className="text-[1.9rem]">{item.title}</h2>
                {item.body.map((p) => <p key={p} className="mt-4">{p}</p>)}
                <Link to={item.link[0]} className="link mt-4 inline-block">{item.link[1]}</Link>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Split title="Press questions">
        <p className="lead">Write to <a className="link" href={`mailto:${site.email}`}>{site.email}</a> or call <a className="link whitespace-nowrap" href={site.phoneHref}>{site.phone}</a>.</p>
      </Split>
    </>
  )
}
