import { useState } from 'react'
import { Filters, PageTop, Section, Split, Steps } from '../components/ui'
import PaperList from '../components/PaperList'
import { useLabels, useList, usePage } from '../lib/content'

export default function ResearchLibrary() {
  const page = usePage('library')
  const papers = useList('papers')
  const { all } = useLabels().general
  const crumbs = [['/research', usePage('research').header.title]]
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(null)
  const q = query.trim().toLowerCase()
  const found = papers.filter((p) =>
    (!category || p.category === category) &&
    `${p.title} ${p.abstract} ${p.authors} ${p.year}`.toLowerCase().includes(q))

  return (
    <>
      <PageTop page={page} path="/research-library" crumbs={crumbs} />
      <Section tone="tint" className="!pt-12">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full max-w-md">
            <label htmlFor="library-search" className="mb-1.5 block font-medium text-ink">{page.search.label}</label>
            <input id="library-search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Filters label="Filter by topic" options={[all, ...new Set(papers.map((p) => p.category))]} value={category || all} onChange={(c) => setCategory(c === all ? null : c)} />
        </div>
        {found.length > 0 ? <PaperList papers={found} heading="h2" /> : (
          <p role="status" className="bg-white p-7">{page.search.empty} <button type="button" className="link" onClick={() => { setQuery(''); setCategory(null) }}>{page.search.reset}</button></p>
        )}
      </Section>
      <Split title={page.method.title}><Steps items={page.method.items} /></Split>
    </>
  )
}
