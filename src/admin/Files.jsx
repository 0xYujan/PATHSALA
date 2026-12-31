import { useId, useState } from 'react'
import { FileText, Trash2, Upload } from 'lucide-react'
import { mediaUrl } from '../lib/api'
import api, { problem, upload } from './api'
import { Dialog, Title, Waiting, useLoad, useSay } from './parts'
import shrink from './shrink'

const ACCEPT = { image: 'image/jpeg,image/png,image/webp,image/avif,image/gif', pdf: 'application/pdf' }
const size = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

function UploadBox({ kind, onDone }) {
  const say = useSay()
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const send = async (files) => {
    if (!files.length) return
    setBusy(true)
    const done = []
    for (const file of files) {
      try { done.push(await upload(await shrink(file))) } catch (err) { say.show(`${file.name}: ${problem(err).message}`, true) }
    }
    setBusy(false)
    if (done.length) onDone(done)
  }
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); send([...e.dataTransfer.files]) }}
      className={`mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border-2 border-dashed p-5 ${over ? 'border-accent bg-tint' : 'border-[#b8c6da] bg-white'}`}
    >
      <input id={id} type="file" multiple className="peer sr-only" accept={kind ? ACCEPT[kind] : `${ACCEPT.image},${ACCEPT.pdf}`} disabled={busy} onChange={(e) => { send([...e.target.files]); e.target.value = '' }} />
      <label htmlFor={id} className="btn btn-primary cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-marigold"><Upload size={18} aria-hidden="true" />{busy ? 'Uploading…' : 'Upload'}</label>
      <p>{kind === 'pdf' ? 'Or drop a PDF here, up to 25 MB.' : kind === 'image' ? 'Or drop a picture here: JPG, PNG, WebP, AVIF or GIF. Big photos are made smaller for you.' : 'Or drop pictures and PDFs here. Big photos are made smaller for you.'}</p>
    </div>
  )
}

const Thumb = ({ file }) => file.kind === 'image'
  ? <img src={mediaUrl(file.src)} alt="" loading="lazy" className="aspect-[4/3] w-full bg-[#e2eaf5] object-contain" />
  : <span className="flex aspect-[4/3] w-full items-center justify-center bg-[#e2eaf5] text-accent"><FileText size={40} aria-hidden="true" /></span>

// Used by every picture or PDF field.
export function FilePicker({ kind, onPick, onClose }) {
  const { data, error, reload } = useLoad(() => api.get('/media'), [])
  const files = (data || []).filter((f) => f.kind === kind)
  return (
    <Dialog title={kind === 'pdf' ? 'Choose a PDF' : 'Choose a picture'} onClose={onClose} wide>
      <UploadBox kind={kind} onDone={(done) => { const first = done.find((f) => f.kind === kind); if (first) onPick(first); else reload() }} />
      {!data ? <Waiting error={error} reload={reload} /> : files.length === 0 ? <p>There are none yet. Upload the first one above.</p> : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {files.map((f) => (
            <li key={f.id}>
              <button type="button" onClick={() => onPick(f)} className="card block w-full overflow-hidden text-left hover:border-accent">
                <Thumb file={f} /><span className="block truncate px-3 py-2 text-ink">{f.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}

export default function Files() {
  const say = useSay()
  const { data, error, reload } = useLoad(() => api.get('/media'), [])
  const remove = async (f) => {
    if (!await say.ask({ title: `Delete ${f.name}?`, text: <p>This cannot be undone.</p>, yes: 'Delete', danger: true })) return
    try { await api.delete(`/media/${f.id}`); await reload(); say.show('Deleted.') } catch (err) { say.show(problem(err).message, true) }
  }
  return (
    <>
      <Title text="Pictures and PDFs you can use on any page.">Pictures and files</Title>
      <UploadBox onDone={(done) => { reload(); say.show(done.length === 1 ? 'Uploaded.' : `${done.length} files uploaded.`) }} />
      {!data ? <Waiting error={error} reload={reload} /> : data.length === 0 ? <p className="card p-8 text-ink">There are no files yet.</p> : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {data.map((f) => (
            <li key={f.id} className="card flex flex-col overflow-hidden">
              <a href={mediaUrl(f.src)} target="_blank" rel="noreferrer" aria-label={`Open ${f.name}`}><Thumb file={f} /></a>
              <div className="flex flex-1 items-start gap-1 py-2 pl-3 pr-1">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink" title={f.name}>{f.name}</p>
                  <p className="hint">{size(f.size)}. {f.used_in.length ? `Used in ${f.used_in.join(', ')}` : 'Not used'}</p>
                </div>
                <button type="button" className="icon-btn" aria-label={`Delete ${f.name}`} disabled={f.used_in.length > 0} title={f.used_in.length ? 'Remove it from the pages that use it first' : undefined} onClick={() => remove(f)}><Trash2 size={18} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
