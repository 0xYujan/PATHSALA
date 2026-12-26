import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { sendMessage } from '../lib/api'
import { site } from '../data/site'

// What each kind of enquiry asks for, besides name, email and message.
const KINDS = {
  general: { fields: [], message: 'How can we help?', button: 'Send message' },
  training: {
    fields: [
      { name: 'Course', options: ['AI and machine learning', 'AI workshop', 'Professional training', 'Certification', 'Student program', 'Something else'] },
      { name: 'Number of people', type: 'number' },
    ],
    message: 'What would you like to learn?',
    button: 'Ask about training',
  },
  program: { fields: [{ name: 'Number of people', type: 'number' }, { name: 'When would you like to start?', optional: true }], message: 'Your current level, and what you want to learn', button: 'Send question' },
  project: { fields: [{ name: 'Organization' }, { name: 'Budget or timeline, if you know it', optional: true }], message: 'What do you want to build or improve?', button: 'Send project details' },
  consulting: { fields: [{ name: 'Organization' }, { name: 'Preferred date for a call', type: 'date', optional: true }], message: 'What problem are you trying to solve?', button: 'Ask for a call' },
  language: { fields: [{ name: 'Your level', options: ['Complete beginner', 'I know some phrases', 'I can hold a conversation'] }, { name: 'Where', options: ['In Kathmandu', 'Online'] }], message: 'Why are you learning Nepali, and when are you free?', button: 'Ask about classes' },
  research: { fields: [{ name: 'University or institute', optional: true }, { name: 'Topic', options: ['Nepali or Sanskrit language technology', 'Digital heritage', 'Digital identity', 'Digital transformation', 'Something else'] }], message: 'What would you like to work on?', button: 'Send proposal' },
  partner: { fields: [{ name: 'Organization' }, { name: 'Type of organization', options: ['University or college', 'NGO or research institute', 'Company or startup', 'Government', 'Community group'] }], message: 'What do you have in mind?', button: 'Send proposal' },
  startup: { fields: [{ name: 'Startup or project name' }, { name: 'Website or deck link', type: 'url', optional: true }], message: 'What are you building, and what do you need?', button: 'Apply' },
  internship: { fields: [{ name: 'Area', options: ['Web development', 'AI engineering'] }, { name: 'Link to code or portfolio', type: 'url', optional: true }], message: 'Tell us about yourself and when you can start', button: 'Apply' },
  story: { fields: [{ name: 'Program you took' }, { name: 'What you do now', optional: true }], message: 'Your story, in a few lines', button: 'Send story' },
  job: { fields: [{ name: 'Link to resume or portfolio', type: 'url' }], message: 'Why would you like to join us?', button: 'Send application' },
  event: { fields: [{ name: 'Interested in', options: ['Workshops', 'Hackathons', 'Research talks', 'Speaking at an event'] }], message: 'Anything else we should know?', optionalMessage: true, button: 'Keep me informed' },
}

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v)

export default function EnquiryForm({ kind = 'general', subject = '' }) {
  const config = KINDS[kind]
  const id = useId()
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const set = (name) => (e) => {
    const { value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((v) => ({ ...v, [name]: undefined }))
  }

  const validate = () => {
    const found = {}
    const get = (k) => (values[k] || '').trim()
    if (get('name').length < 2) found.name = 'Enter your name'
    if (!isEmail(get('email'))) found.email = 'Enter a valid email address'
    for (const f of config.fields) {
      if (!f.optional && !get(f.name)) found[f.name] = f.options ? 'Choose an option' : 'Fill in this field'
      else if (f.type === 'url' && get(f.name) && !/^https?:\/\/\S+\.\S+/.test(get(f.name))) found[f.name] = 'Enter a full link, starting with https://'
    }
    if (!config.optionalMessage && get('message').length < 5) found.message = 'Write a few words'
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
      await sendMessage({ name: values.name, email: values.email, message: lines.join('\n') })
      setStatus('sent')
      setValues({})
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="border-t-4 border-blue bg-tint p-7">
        <h3>Thank you. We have your message.</h3>
        <p className="mt-1">{site.replyTime}</p>
        <button type="button" className="link mt-4" onClick={() => setStatus('idle')}>Send another message</button>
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
          {label}{optional && <span className="font-normal text-body"> (optional)</span>}
        </label>
        {options ? (
          <select {...props}>
            <option value="">Choose one</option>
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
    <form onSubmit={submit} noValidate className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
      {field({ name: 'name', label: 'Your name', autoComplete: 'name' })}
      {field({ name: 'email', label: 'Email', type: 'email', autoComplete: 'email' })}
      {config.fields.map((f) => field({ ...f, wide: config.fields.length === 1 }))}
      {field({ name: 'message', label: config.message, rows: 5, wide: true, optional: config.optionalMessage })}
      <div className="sm:col-span-2">
        {status === 'failed' && (
          <p role="alert" className="mb-4 border-l-4 border-[#b3261e] bg-[#fdecea] px-4 py-3 text-ink">
            Your message was not sent. Please try again, or email <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        )}
        <button className="btn btn-primary w-full sm:w-auto" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : config.button}
        </button>
      </div>
    </form>
  )
}

// A full-width band with a heading on the left and the form on the right.
export function EnquirySection({ title, text, kind, subject }) {
  return (
    <section id="enquire" className="band bg-tint">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        <div>
          <h2>{title}</h2>
          {text && <p className="mt-3 max-w-md">{text}</p>}
          <p className="mt-5 max-w-md">
            Prefer to talk? Call <a className="link whitespace-nowrap" href={site.phoneHref}>{site.phone}</a> or see our <Link to="/contact" className="link">contact page</Link>.
          </p>
        </div>
        <div className="rounded-md bg-white p-6 sm:p-9">
          <EnquiryForm key={`${kind}-${subject}`} kind={kind} subject={subject} />
        </div>
      </div>
    </section>
  )
}
