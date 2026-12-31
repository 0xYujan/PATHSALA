import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Filters, PageTop, Picture, Section } from '../components/ui'
import { getPosts } from '../lib/api'
import { useLabels, usePage } from '../lib/content'
import { formatDate } from '../lib/format'

export default function Blog() {
  const page = usePage('blog')
  const { all, retry } = useLabels().general
  const [posts, setPosts] = useState([])
  const [status, setStatus] = useState('loading')
  const [category, setCategory] = useState(null)
  const [query, setQuery] = useState('')

  const load = useCallback(() => {
    setStatus('loading')
    getPosts().then((found) => { setPosts(found); setStatus('ready') }).catch(() => setStatus('failed'))
  }, [])
  useEffect(load, [load])

  const q = query.trim().toLowerCase()
  const found = posts.filter((p) =>
    (!category || p.category === category) && `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q))
  const categories = [all, ...new Set(posts.map((p) => p.category))]

  return (
    <>
      <PageTop page={page} path="/blog" />
      <Section tone="tint" className="!pt-12">
        {status === 'loading' && <p role="status" className="min-h-screen">Loading articles…</p>}
        {status === 'failed' && (
          <p role="alert" className="bg-white p-7">The articles did not load. <button type="button" className="link" onClick={load}>{retry}</button></p>
        )}
        {status === 'ready' && (
          <>
            <div className="mb-8 grid gap-5">
              <div className="w-full max-w-md">
                <label htmlFor="blog-search" className="mb-1.5 block font-medium text-ink">{page.search.label}</label>
                <input id="blog-search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <Filters label="Filter by topic" options={categories} value={category || all} onChange={(c) => setCategory(c === all ? null : c)} />
            </div>
            {found.length > 0 ? (
              <ul className="border-t border-line">
                {found.map((p) => (
                  <li key={p.slug} className="grid gap-x-10 gap-y-2 border-b border-line py-8 md:grid-cols-[14rem_minmax(0,1fr)]">
                    <div>
                      <p className="font-semibold text-accent">{p.category}</p>
                      <p>{formatDate(p.published_at)}</p>
                    </div>
                    <div>
                      <h2 className="text-[1.75rem]"><Link to={`/blog/${p.slug}`} className="hover:text-accent hover:underline">{p.title}</Link></h2>
                      <p className="mt-2 max-w-[62ch]">{p.excerpt}</p>
                      <p className="mt-2 text-ink">{p.read_time}</p>
                      <Picture image={p.cover} className="mt-5 aspect-video w-full max-w-md rounded-md object-cover" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="bg-white p-7">{page.search.empty} <button type="button" className="link" onClick={() => { setQuery(''); setCategory(null) }}>{page.search.reset}</button></p>
            )}
          </>
        )}
      </Section>
    </>
  )
}
