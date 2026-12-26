import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Scene from '../components/Scene'
import SEOHead from '../components/SEOHead'
import { Action, Go } from '../components/Go'
import { Paragraphs } from '../components/Markdown'
import { Cta, FaqSection, LinkRows, Section } from '../components/ui'
import { getPosts, mediaUrl } from '../lib/api'
import { useList, usePage } from '../lib/content'
import { formatDate } from '../lib/format'

function Hero({ hero }) {
  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-sky xl:min-h-[clamp(41rem,48vw,56rem)]">
      <div className="wrap relative z-10 pb-4 pt-10 xl:pt-[clamp(3.25rem,5vw,7rem)]">
        <div className="xl:max-w-[45%]">
          <h1>{hero.title}</h1>
          {hero.nepali && <p lang="ne" className="nepali mt-3 text-[clamp(1.375rem,1.1rem+1.2vw,2rem)] text-brand">{hero.nepali}</p>}
          <p className="lead mt-3 text-ink">{hero.lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Action button={hero.primary} className="btn btn-marigold" />
            <Action button={hero.secondary} className="btn btn-white" />
          </div>
        </div>
      </div>
      {hero.image ? (
        <img src={mediaUrl(hero.image.src)} alt={hero.image.alt} className="mt-6 h-[max(21rem,50vw)] w-full object-cover xl:absolute xl:inset-y-0 xl:right-0 xl:mt-0 xl:h-full xl:w-1/2" />
      ) : (
        <div className="relative -mt-6 h-[max(21rem,50vw)] xl:absolute xl:inset-0 xl:mt-0 xl:h-auto"><Scene sign={hero.sign} /></div>
      )}
    </section>
  )
}

function LatestPosts({ text }) {
  const [posts, setPosts] = useState([])
  useEffect(() => {
    let live = true
    getPosts().then((all) => live && setPosts(all.slice(0, 3))).catch(() => {})
    return () => { live = false }
  }, [])
  if (!posts.length) return null
  return (
    <Section title={text.title}>
      <ul className="grid gap-x-10 gap-y-10 md:grid-cols-3">
        {posts.map((post) => (
          <li key={post.slug} className="border-t border-line pt-4">
            <h3><Link to={`/blog/${post.slug}`} className="hover:text-accent hover:underline">{post.title}</Link></h3>
            <p className="mt-2">{post.excerpt}</p>
            <p className="mt-3 text-ink">{formatDate(post.published_at)}</p>
          </li>
        ))}
      </ul>
      <Link to="/blog" className="link mt-10 inline-block">{text.link}</Link>
    </Section>
  )
}

export default function Home() {
  const page = usePage('home')
  const education = useList('education')
  const { language } = page
  return (
    <>
      <SEOHead title={page.hero.title} seoTitle={page.seo.title} description={page.seo.description || page.hero.lead} path="/" />
      <Hero hero={page.hero} />

      <section className="band">
        <div className="wrap grid gap-x-10 gap-y-12 md:grid-cols-3">
          {page.pillars.items.map((p) => (
            <div key={p.title}>
              <h2>{p.title}</h2>
              <p className="mt-3">{p.text}</p>
              <ul className="mt-5 border-t border-line">
                {p.links.map(({ to, label }) => (
                  <li key={to} className="border-b border-line">
                    <Go to={to} className="block py-3 font-semibold text-accent hover:text-ink hover:underline">{label}</Go>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {education.length > 0 && (
        <Section tone="tint" title={page.programs.title} text={page.programs.text}>
          <LinkRows items={education.map((e) => ({ to: `/education/${e.slug}`, title: e.title, text: e.summary }))} />
        </Section>
      )}

      <section className="band bg-ink text-mist">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
          <div>
            <h2 className="text-white">{language.title}</h2>
            <Paragraphs text={language.text} />
            <Action button={language.button} className="btn btn-light mt-7" />
          </div>
          <figure>
            <p lang="ne" className="nepali text-[clamp(1.75rem,4.3vw,3.25rem)] text-white">{language.sentence}</p>
            <figcaption className="mt-1 text-lg">{language.translation}</figcaption>
            {language.parts.length > 0 && <p className="mt-9 text-white">{language.partsTitle}</p>}
            <dl className={language.parts.length ? 'mt-3 border-t border-white/25' : ''}>
              {language.parts.map(({ part, meaning }) => (
                <div key={part} className="grid grid-cols-[9.5rem_minmax(0,1fr)] items-baseline gap-x-6 border-b border-white/25 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <dt lang="ne" className="nepali text-2xl text-marigold sm:text-[1.75rem]">{part}</dt>
                  <dd className="text-lg">{meaning}</dd>
                </div>
              ))}
            </dl>
          </figure>
        </div>
      </section>

      <LatestPosts text={page.articles} />
      <FaqSection items={page.faqs.items} title={page.faqs.title} line />
      <Cta content={page.cta} />
    </>
  )
}
