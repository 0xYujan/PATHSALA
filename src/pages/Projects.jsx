import { Checks, Cta, PageTop, Picture } from '../components/ui'
import { Action } from '../components/Go'
import { useList, usePage } from '../lib/content'

export default function Projects() {
  const page = usePage('projects')
  return (
    <>
      <PageTop page={page} path="/projects" />
      {useList('projects').map((p, i) => (
        <section key={p.id} className={`band ${i % 2 ? '' : 'bg-tint'}`}>
          <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div>
              <h2>{p.title}</h2>
              <p className="lead mt-4">{p.text}</p>
              <Action button={p.link} className="link mt-5 inline-block" />
              <Picture image={p.image} className="mt-8 w-full rounded-md" />
            </div>
            <div className="border-t border-line pt-5">
              <p>{p.kind}</p>
              <p className="mb-5 font-display text-2xl font-semibold leading-snug text-ink">{p.status}</p>
              <Checks items={p.points} />
            </div>
          </div>
        </section>
      ))}
      <Cta content={page.cta} />
    </>
  )
}
