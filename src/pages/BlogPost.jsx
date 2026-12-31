import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Markdown from '../components/Markdown'
import { LinkRows, PageHeader, Picture, Section } from '../components/ui'
import { getPost, getPosts } from '../lib/api'
import { usePage } from '../lib/content'
import { formatDate } from '../lib/format'
import NotFound from './NotFound'

export default function BlogPost() {
  const { slug } = useParams()
  const { header, detail } = usePage('blog')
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

  if (status === 'missing') return <NotFound />
  if (status !== 'ready') {
    return (
      <div className="wrap min-h-[60vh] py-24">
        {status === 'loading' ? <p role="status">Loading article…</p> : (
          <p role="alert">The article did not load. <Link to="/blog" className="link">{header.title}</Link></p>
        )}
      </div>
    )
  }

  return (
    <>
      <PageHeader title={post.title} lead={post.excerpt} path={`/blog/${slug}`} image={post.cover} crumbs={[['/blog', header.title]]} />
      <article className="border-t border-line">
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-20">
          <div className="lg:border-t lg:border-line lg:pt-4">
            <p className="font-semibold text-accent">{post.category}</p>
            <p>{formatDate(post.published_at)}</p>
            <p>{post.read_time}</p>
          </div>
          <div className="prose max-w-[66ch] text-lg"><Picture image={post.cover} className="w-full rounded-md" /><Markdown text={post.content} /></div>
        </div>
      </article>
      {more.length > 0 && (
        <Section tone="tint" title={detail.moreTitle}>
          <LinkRows items={more.map((p) => ({ to: `/blog/${p.slug}`, title: p.title, text: p.excerpt }))} />
        </Section>
      )}
    </>
  )
}
