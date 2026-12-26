import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Scene from '../components/Scene'
import SEOHead from '../components/SEOHead'
import { Cta, FaqSection, LinkRows, Section } from '../components/ui'
import { getPosts } from '../lib/api'
import { formatDate } from '../lib/format'
import { educationData } from '../data/educationData'
import { site } from '../data/site'

const PILLARS = [
  {
    title: 'Teach',
    text: 'Courses in AI, software and Nepali, for students, working developers and whole teams.',
    links: [['/education/ai-learning-programs', 'AI learning programs'], ['/services/corporate-training', 'Corporate training'], ['/services/nepali-language-classes', 'Nepali language classes']],
  },
  {
    title: 'Build',
    text: 'Websites, cloud products and mobile apps for organizations in Nepal and abroad.',
    links: [['/services/web-development', 'Web development'], ['/services/saas-development', 'SaaS development'], ['/services/ai-consulting', 'AI consulting']],
  },
  {
    title: 'Research',
    text: 'Tools that help computers understand Nepali and Sanskrit, and certificates that are hard to forge.',
    links: [['/research/ai-research', 'Language and AI'], ['/research/blockchain-research', 'Digital identity'], ['/research-library', 'Research library']],
  },
]

const FAQS = [
  ['Is AI Pathshala the same as A and I Pathshala Global?', 'AI Pathshala is our learning app, which is still in development. A and I Pathshala Global is the company behind it, and it also runs the training, software and research work.'],
  ['Do I need a technical background to join a course?', 'No. Some courses start from the beginning, and we check your level before you join so that you land in the right one.'],
  ['Do you work with clients outside Nepal?', 'Yes. We teach online and arrange project hours to overlap with your time zone.'],
  ['Where are you?', `Our office is in ${site.address}.`],
]

const WORD_PARTS = [
  ['विद्यार्थी', 'student'],
  ['हरू', 'more than one'],
  ['ले', 'marks who did it'],
]

function Hero() {
  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-sky xl:min-h-[clamp(41rem,48vw,56rem)]">
      <div className="wrap relative z-10 pb-4 pt-10 xl:pt-[clamp(3.25rem,5vw,7rem)]">
        <div className="xl:max-w-[45%]">
          <h1>Learn AI and build software in Kathmandu</h1>
          <p lang="ne" className="nepali mt-3 text-[clamp(1.375rem,1.1rem+1.2vw,2rem)] text-brick">सिकौँ, बनाऔँ, अनुसन्धान गरौँ</p>
          <p className="lead mt-3 text-ink">We teach practical technology skills, build digital products and research how computers can understand Nepali.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/education" className="btn btn-primary">Find a course</Link>
            <Link to="/services" className="btn btn-white">See our services</Link>
          </div>
        </div>
      </div>
      <div className="relative -mt-6 h-[max(21rem,50vw)] xl:absolute xl:inset-0 xl:mt-0 xl:h-auto"><Scene /></div>
    </section>
  )
}

function LatestPosts() {
  const [posts, setPosts] = useState([])
  useEffect(() => {
    let live = true
    getPosts().then((all) => live && setPosts(all.slice(0, 3))).catch(() => {})
    return () => { live = false }
  }, [])
  if (!posts.length) return null
  return (
    <Section title="From our articles">
      <ul className="grid gap-x-10 gap-y-10 md:grid-cols-3">
        {posts.map((post) => (
          <li key={post.slug} className="border-t border-line pt-4">
            <h3><Link to={`/blog/${post.slug}`} className="hover:text-pine hover:underline">{post.title}</Link></h3>
            <p className="mt-2">{post.excerpt}</p>
            <p className="mt-3 text-ink">{formatDate(post.published_at)}</p>
          </li>
        ))}
      </ul>
      <Link to="/blog" className="link mt-10 inline-block">All articles</Link>
    </Section>
  )
}

export default function Home() {
  return (
    <>
      <SEOHead title="AI training, software and language research" description="A and I Pathshala Global teaches practical AI and software skills, builds digital products and researches Nepali language technology in Kathmandu." path="/" />
      <Hero />

      <section className="band">
        <div className="wrap grid gap-x-10 gap-y-12 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title}>
              <h2>{p.title}</h2>
              <p className="mt-3">{p.text}</p>
              <ul className="mt-5 border-t border-line">
                {p.links.map(([to, label]) => (
                  <li key={to} className="border-b border-line">
                    <Link to={to} className="block py-3 font-semibold text-pine hover:text-ink hover:underline">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <Section tone="tint" title="Find the right program" text="Practical courses, with engineers reviewing your work.">
        <LinkRows items={educationData.map((e) => ({ to: `/education/${e.slug}`, title: e.title, text: e.summary }))} />
      </Section>

      <section className="band bg-ink text-mist">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
          <div>
            <h2 className="text-white">Nepali packs a lot into one word</h2>
            <p className="mt-4">“The students read the book” takes five words in English and three in Nepali, because the grammar is built into the endings. Tools designed for English often split those endings in the wrong place.</p>
            <p className="mt-4">Our researchers combine written grammar rules with machine learning to get this right.</p>
            <Link to="/research" className="btn btn-light mt-7">See our research</Link>
          </div>
          <figure>
            <p lang="ne" className="nepali text-[clamp(1.75rem,4.3vw,3.25rem)] text-white">विद्यार्थीहरूले किताब पढे</p>
            <figcaption className="mt-1 text-lg">The students read the book</figcaption>
            <p className="mt-9 text-white">The first word has three parts:</p>
            <dl className="mt-3 border-t border-white/25">
              {WORD_PARTS.map(([part, meaning]) => (
                <div key={part} className="grid grid-cols-[9.5rem_minmax(0,1fr)] items-baseline gap-x-6 border-b border-white/25 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <dt lang="ne" className="nepali text-2xl text-marigold sm:text-[1.75rem]">{part}</dt>
                  <dd className="text-lg">{meaning}</dd>
                </div>
              ))}
            </dl>
          </figure>
        </div>
      </section>

      <LatestPosts />
      <div className="border-t border-line"><FaqSection items={FAQS} /></div>
      <Cta title="Not sure where to start?" text={`Tell us what you want to learn or build. ${site.replyTime}`} />
    </>
  )
}
