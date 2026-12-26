import { useState } from 'react'
import { sendMessage } from '../lib/api'
import { site } from '../data/site'
import { Dialog } from './ui'

function RequestCopy({ paper, onClose }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      await sendMessage({ name, email, message: `Subject: Paper request\nPaper: ${paper.title} (${paper.year})` })
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <Dialog title={status === 'sent' ? 'Request received' : 'Request a copy'} onClose={onClose}>
      {status === 'sent' ? (
        <p role="status">Thank you. We will email the paper to you. {site.replyTime}</p>
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          <p>{paper.title}</p>
          <div>
            <label htmlFor="paper-name" className="mb-1.5 block font-medium text-ink">Your name</label>
            <input id="paper-name" className="field" required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="paper-email" className="mb-1.5 block font-medium text-ink">Email</label>
            <input id="paper-email" className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {status === 'failed' && <p role="alert" className="text-[#b3261e]">Your request was not sent. Please try again, or email {site.email}.</p>}
          <button className="btn btn-primary" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Request copy'}</button>
        </form>
      )}
    </Dialog>
  )
}

export default function PaperList({ papers }) {
  const [selected, setSelected] = useState(null)
  return (
    <>
      <ul className="border-t border-line">
        {papers.map((paper) => (
          <li key={paper.slug} className="grid gap-x-10 gap-y-4 border-b border-line py-7 md:grid-cols-[5rem_minmax(0,1fr)_auto]">
            <p className="font-display text-2xl font-semibold leading-snug text-blue">{paper.year}</p>
            <div>
              <h3 className="max-w-[44ch]">{paper.title}</h3>
              <p className="mt-2 max-w-[68ch]">{paper.abstract}</p>
              <p className="mt-2 text-ink">{paper.authors}. {paper.category}.</p>
            </div>
            <div><button type="button" className="btn btn-outline" aria-label={`Request a copy of ${paper.title}`} onClick={() => setSelected(paper)}>Request a copy</button></div>
          </li>
        ))}
      </ul>
      {selected && <RequestCopy paper={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
