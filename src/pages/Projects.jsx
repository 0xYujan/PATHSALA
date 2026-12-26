import { Link } from 'react-router-dom'
import { Checks, Cta, PageHeader } from '../components/ui'
import { projects } from '../data/companyData'

export default function Projects() {
  return (
    <>
      <PageHeader title="Projects" nepali="परियोजनाहरू" path="/projects" lead="What we are building and researching, and how far along each one is." />
      {projects.map((p, i) => (
        <section key={p.title} className={`band ${i % 2 ? '' : 'bg-tint'}`}>
          <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div>
              <h2>{p.title}</h2>
              <p className="lead mt-4">{p.text}</p>
              {p.to && <Link to={p.to[0]} className="link mt-5 inline-block">{p.to[1]}</Link>}
            </div>
            <div className="border-t border-line pt-5">
              <p>{p.kind}</p>
              <p className="mb-5 font-display text-2xl font-semibold leading-snug text-ink">{p.status}</p>
              <Checks items={p.points} />
            </div>
          </div>
        </section>
      ))}
      <Cta title="Have something to build?" text="Tell us about it. We can plan the first version together." />
    </>
  )
}
