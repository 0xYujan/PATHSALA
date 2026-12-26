import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, X } from 'lucide-react'

// ── Loading data ─────────────────────────────────────────────
// Runs `load` now and whenever `deps` change. An older answer never replaces a newer one.
export function useLoad(load, deps) {
  const [state, setState] = useState({ data: null, error: null })
  const turn = useRef(0)
  const reload = useCallback(() => {
    const mine = ++turn.current
    return load().then(
      (data) => mine === turn.current && setState({ data, error: null }),
      (error) => mine === turn.current && setState((s) => ({ ...s, error })),
    )
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); return () => { turn.current++ } }, [reload])
  return { ...state, reload, setData: (data) => setState({ data, error: null }) }
}

export function Waiting({ error, reload }) {
  if (!error) return <p role="status" className="py-10">Loading…</p>
  const gone = error.response?.status === 404
  return (
    <div role="alert" className="card p-6">
      <p className="text-ink">{gone ? error.response.data.detail : 'This did not load. Check that the backend is running.'}</p>
      {!gone && <button type="button" className="link mt-2" onClick={reload}>Try again</button>}
    </div>
  )
}

// ── Page furniture ───────────────────────────────────────────
export function Title({ children, text, actions, back }) {
  useEffect(() => { document.title = `${typeof children === 'string' ? children : 'Admin'} | Admin` }, [children])
  return (
    <div className="mb-6">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h1>{children}</h1>
          {text && <p className="mt-1.5 max-w-[70ch]">{text}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  )
}

const TAGS = { green: 'bg-[#dcefe6] text-[#14563a]', yellow: 'bg-[#ffeec7] text-[#6b4700]', gray: 'bg-[#e5eaf2] text-[#435470]', red: 'bg-[#fbe3e1] text-[#8c241d]' }
export const Tag = ({ color = 'gray', children }) => <span className={`tag ${TAGS[color]}`}>{children}</span>

export function Labeled({ id, label, hint, error, optional, children }) {
  return (
    <div data-error={error ? '' : undefined}>
      <label htmlFor={id} className="mb-1 block font-medium text-ink">{label}{optional && <span className="font-normal text-body"> (optional)</span>}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="hint mt-1">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 font-medium text-[#a32018]">{error}</p>}
    </div>
  )
}

export function Pages({ page, total, perPage, onChange }) {
  const last = Math.max(1, Math.ceil(total / perPage))
  if (last === 1) return null
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center gap-3">
      <button type="button" className="btn btn-plain" disabled={page <= 1} onClick={() => onChange(page - 1)}>Newer</button>
      <span>Page {page} of {last}</span>
      <button type="button" className="btn btn-plain" disabled={page >= last} onClick={() => onChange(page + 1)}>Older</button>
    </nav>
  )
}

export const when = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
export const dayOf = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// ── Dialogs ──────────────────────────────────────────────────
export function Dialog({ title, onClose, wide, children }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className={`m-auto max-h-[90vh] rounded-lg bg-white p-0 text-body backdrop:bg-ink/60 ${wide ? 'w-[min(64rem,calc(100%-2rem))]' : 'w-[min(32rem,calc(100%-2rem))]'}`}
    >
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="icon-btn -mr-2 -mt-2"><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

// ── Notices and questions, from anywhere in the panel ────────
const Say = createContext(null)
export const useSay = () => useContext(Say)

export function SayProvider({ children }) {
  const [notice, setNotice] = useState(null)
  const [question, setQuestion] = useState(null)
  const timer = useRef(0)

  const show = useCallback((text, bad = false) => {
    clearTimeout(timer.current)
    setNotice({ text, bad })
    timer.current = setTimeout(() => setNotice(null), bad ? 9000 : 4000)
  }, [])
  // Resolves to true when the person agrees.
  const ask = useCallback((q) => new Promise((resolve) => setQuestion({ ...q, resolve })), [])
  const answer = (yes) => { question.resolve(yes); setQuestion(null) }

  const [value] = useState({ show, ask })
  return (
    <Say.Provider value={value}>
      {children}
      <div aria-live="polite" className="fixed bottom-24 right-5 z-[60] max-w-[min(28rem,calc(100%-2.5rem))]">
        {notice && (
          <div role={notice.bad ? 'alert' : undefined} className={`flex items-start gap-3 rounded-md px-4 py-3 text-white shadow-lg ${notice.bad ? 'bg-[#8c241d]' : 'bg-ink'}`}>
            {notice.bad ? <CircleAlert size={20} className="mt-0.5 shrink-0" /> : <CircleCheck size={20} className="mt-0.5 shrink-0" />}
            <p>{notice.text}</p>
            <button type="button" aria-label="Close" onClick={() => setNotice(null)}><X size={18} className="mt-0.5" /></button>
          </div>
        )}
      </div>
      {question && (
        <Dialog title={question.title} onClose={() => answer(false)}>
          <div className="space-y-3">{question.text}</div>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn btn-plain" onClick={() => answer(false)}>{question.no || 'Cancel'}</button>
            {question.yes && <button type="button" className={`btn ${question.danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => answer(true)}>{question.yes}</button>}
          </div>
        </Dialog>
      )}
    </Say.Provider>
  )
}
