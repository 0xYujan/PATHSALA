import { Link } from 'react-router-dom'
import { PageHeader, Section, LinkRows } from '../components/ui'
import { EnquirySection } from '../components/EnquiryForm'
import PaperList from '../components/PaperList'
import { labs, papers, researchData } from '../data/researchData'

export default function Research() {
  return (
    <>
      <PageHeader title="Research" nepali="अनुसन्धान" path="/research" lead="We study how computers can understand Nepali and Sanskrit, how records can be checked without giving up privacy, and how organizations take up new technology.">
        <a href="#enquire" className="btn btn-primary">Propose a project</a>
        <Link to="/research-library" className="btn btn-outline">Research library</Link>
      </PageHeader>
      <Section tone="tint" title="What we work on">
        <LinkRows items={researchData.map((r) => ({ to: `/research/${r.slug}`, title: r.title, text: r.summary }))} />
      </Section>
      <Section id="labs" title="Our labs">
        <ul className="grid gap-x-10 gap-y-10 md:grid-cols-3">
          {labs.map((lab) => (
            <li key={lab.name} className="flex flex-col border-t border-line pt-4">
              <h3>{lab.name}</h3>
              <p className="mt-2">{lab.text}</p>
              <p className="mt-3 text-ink">Led by {lab.lead}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section tone="tint" title="Papers and working notes" text="Ask for a copy and we will email it to you.">
        <PaperList papers={papers} />
      </Section>
      <Section title="Study with our researchers" className="!pb-0">
        <LinkRows items={[
          { to: '/education/research-programs', title: 'Research programs', text: 'Supervised projects for postgraduates and developers.' },
          { to: '/programs/academic-collaborations', title: 'Academic collaborations', text: 'Joint studies and new courses with universities.' },
        ]} />
      </Section>
      <div className="h-[clamp(3.5rem,7vw,6.5rem)]" />
      <EnquirySection title="Propose a project" text="We work with universities, scholars and language organizations. Tell us what you are working on." kind="research" subject="Research collaboration" />
    </>
  )
}
