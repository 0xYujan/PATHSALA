import { useState } from 'react'
import { mediaUrl, sendMessage } from '../lib/api'
import { useLabels } from '../lib/content'
import { Inline } from './Markdown'
import Trap from './Trap'
import { Dialog } from './ui'

function RequestCopy({ paper, onClose }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [extra, setExtra] = useState('')
  const { forms, papers: labels } = useLabels()

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      await sendMessage({ name, email, message: `Subject: Paper request\nPaper: ${paper.title} (${paper.year})`, extra })
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <Dialog title={status === 'sent' ? labels.sentTitle : labels.request} onClose={onClose}>
      {status === 'sent' ? (
        <p role="status">{labels.sentText}</p>
      ) : (
        <form onSubmit={submit} className="relative grid gap-4">
          <Trap value={extra} onChange={setExtra} />
          <p>{paper.title}</p>
          <div>
            <label htmlFor="paper-name" className="mb-1.5 block font-medium text-ink">{forms.name}</label>
            <input id="paper-name" className="field" required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="paper-email" className="mb-1.5 block font-medium text-ink">{forms.email}</label>
            <input id="paper-email" className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {status === 'failed' && <p role="alert" className="text-[#b3261e]"><Inline text={forms.failed} /></p>}
          {forms.consent && <p><Inline text={forms.consent} /></p>}
          <button className="btn btn-primary" disabled={status === 'sending'}>{status === 'sending' ? forms.sending : labels.send}</button>
        </form>
      )}
    </Dialog>
  )
}

// `heading` is one level below the heading that comes before the list.
export default function PaperList({ papers, heading: Heading = 'h3' }) {
  const [selected, setSelected] = useState(null)
  const labels = useLabels().papers
  return (
    <>
      <ul className="border-t border-line">
        {papers.map((paper) => (
          <li key={paper.slug} className="grid gap-x-10 gap-y-4 border-b border-line py-7 md:grid-cols-[5rem_minmax(0,1fr)_auto]">
            <p className="font-display text-2xl font-semibold leading-snug text-accent">{paper.year}</p>
            <div>
              <Heading className="max-w-[44ch] text-[1.3125rem] font-semibold leading-[1.3]">{paper.title}</Heading>
              <p className="mt-2 max-w-[68ch]">{paper.abstract}</p>
              <p className="mt-2 text-ink">{paper.authors}. {paper.category}.</p>
            </div>
            <div>
              {paper.file ? (
                <a className="btn btn-outline" href={mediaUrl(paper.file.src)} target="_blank" rel="noreferrer" aria-label={`${labels.download}: ${paper.title}`}>{labels.download}</a>
              ) : (
                <button type="button" className="btn btn-outline" aria-label={`${labels.request}: ${paper.title}`} onClick={() => setSelected(paper)}>{labels.request}</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {selected && <RequestCopy paper={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
