import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Markdown from '../components/Markdown'
import { LinkRows, PageHeader, Section } from '../components/ui'
import { getPost, getPosts } from '../lib/api'
import { formatDate } from '../lib/format'
import NotFound from './NotFound'

export default function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [more, setMore] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let live = true
    setStatus('loading')
    getPost(slug)
      .then((p) => { if (live) { setPost(p); setStatus('ready') } })
      .catch((err) => live && setStatus(err.response?.status === 404 ? 'missing' : 'failed'))
    getPosts().then((all) => live && setMore(all.filter((p) => p.slug !== slug).slice(0, 3))).catch(() => {})
    return () => { live = false }
  }, [slug])

  if (status === 'missing') return <NotFound what="article" to="/blog" label="See all articles" />
  if (status !== 'ready') {
    return (
      <div className="wrap min-h-[60vh] py-24">
        {status === 'loading' ? <p role="status">Loading article…</p> : (
          <p role="alert">The article did not load. <Link to="/blog" className="link">Back to all articles</Link></p>
        )}
      </div>
    )
  }

  return (
    <>
      <PageHeader title={post.title} lead={post.excerpt} word="लेख" path={`/blog/${slug}`} crumbs={[['/blog', 'Articles']]} />
      <article className="border-t border-line">
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-20">
          <div className="lg:border-t-4 lg:border-blue lg:pt-4">
            <p className="font-semibold text-blue">{post.category}</p>
            <p>{formatDate(post.published_at)}</p>
            <p>{post.read_time}</p>
          </div>
          <div className="prose max-w-[66ch] text-lg"><Markdown text={post.content} /></div>
        </div>
      </article>
      {more.length > 0 && (
        <Section tone="tint" title="More articles">
          <LinkRows items={more.map((p) => ({ to: `/blog/${p.slug}`, title: p.title, text: p.excerpt }))} />
        </Section>
      )}
    </>
  )
}
