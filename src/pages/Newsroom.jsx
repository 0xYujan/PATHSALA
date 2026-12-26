import { PageTop, Picture, Section, Split } from '../components/ui'
import { Action } from '../components/Go'
import { Inline, Paragraphs } from '../components/Markdown'
import { useList, usePage } from '../lib/content'
import { formatDate } from '../lib/format'

export default function Newsroom() {
  const page = usePage('newsroom')
  const news = useList('news')
  return (
    <>
      <PageTop page={page} path="/newsroom" />
      {news.length > 0 && (
        <Section tone="tint">
          <div className="border-t border-line">
            {news.map((item) => (
              <article key={item.id} className="grid gap-x-10 gap-y-3 border-b border-line py-10 md:grid-cols-[14rem_minmax(0,1fr)]">
                <div>
                  <time dateTime={item.date} className="block font-display text-2xl font-semibold leading-tight text-accent">{formatDate(item.date)}</time>
                  <p className="mt-1">{item.category}</p>
                </div>
                <div className="max-w-[65ch]">
                  <h2 className="text-[1.9rem]">{item.title}</h2>
                  <Paragraphs text={item.body} />
                  <Action button={item.link} className="link mt-4 inline-block" />
                  <Picture image={item.image} className="mt-6 w-full rounded-md" />
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}
      <Split title={page.press.title}><p className="lead"><Inline text={page.press.text} /></p></Split>
    </>
  )
}
