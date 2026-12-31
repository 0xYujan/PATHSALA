import { useId, useState } from 'react'
import { sendMessage } from '../lib/api'
import { useCompany, useLabels, useList } from '../lib/content'
import { Inline } from './Markdown'
import Trap from './Trap'

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v)

// `kind` is one of the forms in the admin panel. Every form also asks for a name, an email and a message.
export default function EnquiryForm({ kind = 'general', subject = '' }) {
  const forms = useList('forms')
  const config = forms.find((f) => f.slug === kind) || forms.find((f) => f.slug === 'general')
  const { replyTime } = useCompany()
  const { forms: labels, errors: messages } = useLabels()
  const id = useId()
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [extra, setExtra] = useState('')

  const set = (name) => (e) => {
    const { value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((v) => ({ ...v, [name]: undefined }))
  }

  const validate = () => {
    const found = {}
    const get = (k) => (values[k] || '').trim()
    if (get('name').length < 2) found.name = messages.name
    if (!isEmail(get('email'))) found.email = messages.email
    for (const f of config.fields) {
      if (!f.optional && !get(f.name)) found[f.name] = f.type === 'select' ? messages.choose : messages.empty
      else if (f.type === 'url' && get(f.name) && !/^https?:\/\/\S+\.\S+/.test(get(f.name))) found[f.name] = messages.url
    }
    if (!config.optionalMessage && get('message').length < 5) found.message = messages.message
    return found
  }

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) {
      requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    setStatus('sending')
    const lines = [
      subject && `Subject: ${subject}`,
      ...config.fields.map((f) => values[f.name]?.trim() && `${f.name}: ${values[f.name].trim()}`),
      values.message?.trim() && `\n${values.message.trim()}`,
    ].filter(Boolean)
    try {
      await sendMessage({ name: values.name, email: values.email, message: lines.join('\n'), extra })
      setStatus('sent')
      setValues({})
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="bg-tint p-7">
        <h3>{labels.sentTitle}</h3>
        <p className="mt-1">{replyTime}</p>
        <button type="button" className="link mt-4" onClick={() => setStatus('idle')}>{labels.again}</button>
      </div>
    )
  }

  const field = ({ name, label = name, type = 'text', options, optional, autoComplete, rows, wide }) => {
    const fieldId = `${id}-${name}`
    const props = {
      id: fieldId,
      value: values[name] || '',
      onChange: set(name),
      className: 'field',
      'aria-invalid': errors[name] ? 'true' : undefined,
      'aria-describedby': errors[name] ? `${fieldId}-error` : undefined,
    }
    return (
      <div key={name} className={wide ? 'sm:col-span-2' : ''}>
        <label htmlFor={fieldId} className="mb-1.5 block font-medium text-ink">
          {label}{optional && <span className="font-normal text-body"> {labels.optional}</span>}
        </label>
        {type === 'select' ? (
          <select {...props}>
            <option value="">{labels.choose}</option>
            {options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ) : rows ? (
          <textarea {...props} rows={rows} maxLength={4000} />
        ) : (
          <input {...props} type={type} autoComplete={autoComplete} min={type === 'number' ? 1 : undefined} maxLength={type === 'text' ? 120 : undefined} placeholder={type === 'url' ? 'https://' : undefined} />
        )}
        {errors[name] && <p id={`${fieldId}-error`} className="mt-1 text-[#b3261e]">{errors[name]}</p>}
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-x-5 gap-y-5 sm:grid-cols-2">
      <Trap value={extra} onChange={setExtra} />
      {field({ name: 'name', label: labels.name, autoComplete: 'name' })}
      {field({ name: 'email', label: labels.email, type: 'email', autoComplete: 'email' })}
      {config.fields.map((f) => field({ ...f, wide: config.fields.length === 1 }))}
      {field({ name: 'message', label: config.message, rows: 5, wide: true, optional: config.optionalMessage })}
      <div className="sm:col-span-2">
        {status === 'failed' && (
          <p role="alert" className="mb-4 border-l-4 border-[#b3261e] bg-[#fdecea] px-4 py-3 text-ink">
            <Inline text={labels.failed} />
          </p>
        )}
        {labels.consent && <p className="mb-4 max-w-[60ch]"><Inline text={labels.consent} /></p>}
        <button className="btn btn-primary w-full sm:w-auto" disabled={status === 'sending'}>
          {status === 'sending' ? labels.sending : config.button}
        </button>
      </div>
    </form>
  )
}

// A full-width band with a heading on the left and the form on the right.
export function EnquirySection({ title, text, kind, subject }) {
  const { talk } = useLabels().forms
  return (
    <section id="enquire" className="band bg-tint">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        <div>
          <h2>{title}</h2>
          {text && <p className="mt-3 max-w-md">{text}</p>}
          <p className="mt-5 max-w-md"><Inline text={talk} /></p>
        </div>
        <div className="rounded-md bg-white p-6 sm:p-9">
          <EnquiryForm key={`${kind}-${subject}`} kind={kind} subject={subject} />
        </div>
      </div>
    </section>
  )
}
