import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Filters, PageHeader, Section } from '../components/ui'
import { getPosts } from '../lib/api'
import { formatDate } from '../lib/format'

export default function Blog() {
  const [posts, setPosts] = useState([])
  const [status, setStatus] = useState('loading')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const load = useCallback(() => {
    setStatus('loading')
    getPosts().then((all) => { setPosts(all); setStatus('ready') }).catch(() => setStatus('failed'))
  }, [])
  useEffect(load, [load])

  const q = query.trim().toLowerCase()
  const found = posts.filter((p) =>
    (category === 'All' || p.category === category) && `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q))
  const categories = ['All', ...new Set(posts.map((p) => p.category))]

  return (
    <>
      <PageHeader title="Articles" word="लेख" path="/blog" lead="Short, practical pieces on AI, software, education and language, written by our team." />
      <Section tone="tint" className="!pt-12">
        {status === 'loading' && <p role="status">Loading articles…</p>}
        {status === 'failed' && (
          <p role="alert" className="border-t-4 border-blue bg-white p-7">The articles did not load. <button type="button" className="link" onClick={load}>Try again</button></p>
        )}
        {status === 'ready' && (
          <>
            <div className="mb-8 grid gap-5">
              <div className="w-full max-w-md">
                <label htmlFor="blog-search" className="mb-1.5 block font-medium text-ink">Search articles</label>
                <input id="blog-search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <Filters label="Filter by topic" options={categories} value={category} onChange={setCategory} />
            </div>
            {found.length > 0 ? (
              <ul className="border-t border-line">
                {found.map((p) => (
                  <li key={p.slug} className="grid gap-x-10 gap-y-2 border-b border-line py-8 md:grid-cols-[14rem_minmax(0,1fr)]">
                    <div>
                      <p className="font-semibold text-blue">{p.category}</p>
                      <p>{formatDate(p.published_at)}</p>
                    </div>
                    <div>
                      <h2 className="text-[1.75rem]"><Link to={`/blog/${p.slug}`} className="hover:text-blue hover:underline">{p.title}</Link></h2>
                      <p className="mt-2 max-w-[62ch]">{p.excerpt}</p>
                      <p className="mt-2 text-ink">{p.read_time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="border-t-4 border-blue bg-white p-7">No articles match. <button type="button" className="link" onClick={() => { setQuery(''); setCategory('All') }}>Show all articles</button></p>
            )}
          </>
        )}
      </Section>
    </>
  )
}
