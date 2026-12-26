import { useState } from 'react'
import { Filters, PageHeader, Section, Steps, Split } from '../components/ui'
import PaperList from '../components/PaperList'
import { papers } from '../data/researchData'

const CATEGORIES = ['All', ...new Set(papers.map((p) => p.category))]
const METHOD = [
  ['Collect', 'We gather, scan and clean texts or records, and note where they came from.'],
  ['Describe', 'We mark up grammar, structure and metadata so that others can check our reading.'],
  ['Test', 'We train or build a small version and compare it with existing tools.'],
  ['Share', 'We write up what worked and what did not.'],
]

export default function ResearchLibrary() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const q = query.trim().toLowerCase()
  const found = papers.filter((p) =>
    (category === 'All' || p.category === category) &&
    `${p.title} ${p.abstract} ${p.authors} ${p.year}`.toLowerCase().includes(q))

  return (
    <>
      <PageHeader title="Research library" word="पुस्तकालय" path="/research-library" lead="Papers and working notes from our labs. Ask for a copy and we will email it to you." crumbs={[['/research', 'Research']]} />
      <Section tone="tint" className="!pt-12">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full max-w-md">
            <label htmlFor="library-search" className="mb-1.5 block font-medium text-ink">Search by title, topic or author</label>
            <input id="library-search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Filters label="Filter by topic" options={CATEGORIES} value={category} onChange={setCategory} />
        </div>
        {found.length > 0 ? <PaperList papers={found} /> : (
          <p role="status" className="border-t-4 border-blue bg-white p-7">Nothing matches. <button type="button" className="link" onClick={() => { setQuery(''); setCategory('All') }}>Show all papers</button></p>
        )}
      </Section>
      <Split title="How we work"><Steps items={METHOD} /></Split>
    </>
  )
}
