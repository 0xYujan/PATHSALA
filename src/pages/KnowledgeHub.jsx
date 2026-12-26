import { useState } from 'react'
import { Columns, PageTop, Section, Split, Steps } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { useList, usePage } from '../lib/content'

export default function KnowledgeHub() {
  const page = usePage('knowledgeHub')
  const crumbs = [['/education', usePage('education').header.title]]
  const paths = useList('learningPaths')
  const glossary = useList('glossary')
  const tools = useList('tools')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const found = glossary.filter((g) => `${g.term} ${g.full} ${g.definition} ${g.category}`.toLowerCase().includes(q))
  const text = page.glossary

  return (
    <>
      <PageTop page={page} path="/knowledge-hub" crumbs={crumbs} />
      {paths.length > 0 && (
        <Section tone="tint" title={page.paths.title} text={page.paths.text}>
          <div className="grid gap-x-16 gap-y-14 md:grid-cols-2">
            {paths.map((path) => (
              <div key={path.id}>
                <h3 className="text-[1.6rem]">{path.title}</h3>
                <p className="mb-7 mt-1">{path.text}</p>
                <Steps items={path.steps} />
              </div>
            ))}
          </div>
        </Section>
      )}
      {glossary.length > 0 && (
        <Split
          id="glossary"
          title={text.title}
          text={text.text}
          aside={(
            <div className="mt-6 max-w-sm">
              <label htmlFor="glossary-search" className="mb-1.5 block font-medium text-ink">{text.label}</label>
              <input id="glossary-search" type="search" className="field" placeholder={text.placeholder} value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          )}
        >
          {found.length > 0 ? (
            <dl className="border-t border-line">
              {found.map((g) => (
                <div key={g.id} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <dt className="font-display text-xl font-semibold leading-snug text-ink">{g.term}</dt>
                  <dd>{g.full && <span className="block text-ink">{g.full}</span>}{g.definition}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p role="status">{text.empty} <button type="button" className="link" onClick={() => setQuery('')}>{text.reset}</button></p>
          )}
        </Split>
      )}
      {tools.length > 0 && (
        <Section tone="ink" title={page.tools.title}>
          <Columns dark items={tools.map((t) => ({ title: t.title, text: t.tools.join(', ') }))} />
        </Section>
      )}
      <EnquirySection title={page.enquiry.title} text={page.enquiry.text} kind={page.enquiry.form} subject="Syllabus request" />
    </>
  )
}
