import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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

// A Nepali sentence split into the parts a language model needs to recognize.
const SENTENCE = [
  [['विद्यार्थी', 'student'], ['हरू', 'plural'], ['ले', 'the doer']],
  [['किताब', 'book']],
  [['पढ्', 'read'], ['ए', 'past, plural']],
]

function Hero() {
  return (
    <section className="overflow-hidden bg-blue text-white">
      <div className="wrap pb-10 pt-12 lg:pb-14 lg:pt-16">
        <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <h1 className="text-white">Learn AI and build software with a team in Kathmandu</h1>
          <div>
            <p className="lead">We teach practical technology skills, build digital products and research how computers can understand Nepali.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/education" className="btn btn-marigold">Find a course</Link>
              <Link to="/services" className="btn btn-light">See our services</Link>
            </div>
          </div>
        </div>

        <figure className="mt-12 [--word:clamp(4.3rem,22.2vw,20rem)] lg:mt-20">
          <div className="hang flex w-full text-[length:var(--word)]" style={{ '--hang-right': '0.16em' }} lang="ne" role="img" aria-label="पाठशाला">
            <span>पाठ</span><span className="text-sky">शाला</span>
            <svg viewBox="0 0 84 78" aria-hidden="true" className="plane absolute right-0 top-[-0.13em] w-[0.42em]">
              <path d="M0 0 84 39H14z" fill="#ffa51f" />
              <path d="M14 39H84L0 78z" fill="#fff" />
            </svg>
          </div>
          <figcaption className="mt-[calc(var(--word)*-0.31+1.5rem)] lg:mt-[calc(var(--word)*-0.31+2.25rem)] flex flex-wrap gap-x-10 gap-y-1 text-lg lg:text-xl">
            <span><b className="font-semibold">पाठ</b> pāṭh, a lesson</span>
            <span className="text-[#bfe8ff]"><b className="font-semibold">शाला</b> shālā, a house</span>
            <span>Together, a school</span>
          </figcaption>
        </figure>
      </div>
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
          <li key={post.slug} className="border-t-4 border-blue pt-4">
            <h3><Link to={`/blog/${post.slug}`} className="hover:text-blue hover:underline">{post.title}</Link></h3>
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
                    <Link to={to} className="block py-3 font-semibold text-blue hover:text-ink hover:underline">{label}</Link>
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

      <section className="band bg-ink text-[#c3d0e6]">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
          <div>
            <h2 className="text-white">Nepali packs a lot into one word</h2>
            <p className="mt-4">“The students read the book” takes five words in English and three in Nepali, because the grammar is built into the endings. Tools designed for English often split those endings in the wrong place.</p>
            <p className="mt-4">Our researchers combine written grammar rules with machine learning to get this right.</p>
            <Link to="/research" className="btn btn-light mt-7">See our research</Link>
          </div>
          <figure>
            <div lang="ne" className="flex flex-wrap gap-x-5 gap-y-8 sm:gap-x-7">
              {SENTENCE.map((word, i) => (
                <div key={i} className="flex gap-1">
                  {word.map(([part, gloss], j) => (
                    <div key={part} className={`border-t-4 px-1 pt-2 ${j ? 'border-marigold' : 'border-sky'}`}>
                      <span className={`block font-display text-[clamp(2rem,5.2vw,3.5rem)] font-semibold leading-tight ${j ? 'text-marigold' : 'text-white'}`}>{part}</span>
                      <span lang="en" className="mt-1 block text-base">{gloss}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <figcaption className="mt-8">विद्यार्थीहरूले किताब पढे, split into stems and endings.</figcaption>
          </figure>
        </div>
      </section>

      <LatestPosts />
      <div className="border-t border-line"><FaqSection items={FAQS} /></div>
      <Cta title="Not sure where to start?" text={`Tell us what you want to learn or build. ${site.replyTime}`} />
    </>
  )
}
