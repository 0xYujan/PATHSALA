import { useState } from 'react'
import { Columns, PageHeader, Section, Split, Steps } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import { glossary, learningPaths, toolDirectories } from '../data/knowledgeData'

export default function KnowledgeHub() {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const found = glossary.filter((g) => `${g.term} ${g.full || ''} ${g.definition} ${g.category}`.toLowerCase().includes(q))

  return (
    <>
      <PageHeader title="Knowledge hub" nepali="ज्ञान केन्द्र" path="/knowledge-hub" lead="Free learning paths, plain explanations of technical terms and the tools we recommend." crumbs={[['/education', 'Education']]} />
      <Section tone="tint" title="Learning paths" text="Follow the steps in order. Each one builds on the last.">
        <div className="grid gap-x-16 gap-y-14 md:grid-cols-2">
          {learningPaths.map((path) => (
            <div key={path.id}>
              <h3 className="text-[1.6rem]">{path.title}</h3>
              <p className="mb-7 mt-1">{path.text}</p>
              <Steps items={path.steps} />
            </div>
          ))}
        </div>
      </Section>
      <Split
        id="glossary"
        title="Glossary"
        text="What the terms mean, without the jargon."
        aside={(
          <div className="mt-6 max-w-sm">
            <label htmlFor="glossary-search" className="mb-1.5 block font-medium text-ink">Search terms</label>
            <input id="glossary-search" type="search" className="field" placeholder="For example, RAG" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        )}
      >
        {found.length > 0 ? (
          <dl className="border-t border-line">
            {found.map((g) => (
              <div key={g.term} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <dt className="font-display text-xl font-semibold leading-snug text-ink">{g.term}</dt>
                <dd>{g.full && <span className="block text-ink">{g.full}</span>}{g.definition}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p role="status">No term matches “{query}”. <button type="button" className="link" onClick={() => setQuery('')}>Show all terms</button></p>
        )}
      </Split>
      <Section tone="ink" title="Tools we recommend">
        <Columns dark items={toolDirectories.map(([title, tools]) => [title, tools.join(', ')])} />
      </Section>
      <EnquirySection title="Ask for a syllabus" text="Tell us which course interests you and we will email the outline." kind="training" subject="Syllabus request" />
    </>
  )
}
