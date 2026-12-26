import { Cta, LinkRows, PageHeader, Split } from '../components/ui'
import { programsData } from '../data/programsData'

const rows = (group) => programsData.filter((p) => p.group === group).map((p) => ({ to: `/programs/${p.slug}`, title: p.title, text: p.summary }))

export default function Programs() {
  return (
    <>
      <PageHeader title="Programs" nepali="कार्यक्रमहरू" path="/programs" lead="Ways to join us or work with us, for founders, students, universities and companies." />
      <div className="border-t border-line">
        <Split title="Join us" text="For people who want to learn, build or start something." tone="tint"><LinkRows items={rows('Join')} /></Split>
        <Split title="Partner with us" text="For organizations that want to work together."><LinkRows items={rows('Partner')} /></Split>
      </div>
      <Cta title="Looking for a course?" text="Our training programs are listed under Education." to="/education" label="See education programs" />
    </>
  )
}
