import { useState } from 'react'
import logo from '../assets/logo.png'
import api, { problem } from './api'
import { Labeled } from './parts'

function Frame({ title, text, children }) {
  return (
    <main className="admin flex min-h-screen items-center justify-center bg-sky p-5">
      <div className="w-full max-w-md rounded-lg bg-white p-7 sm:p-9">
        <img src={logo} alt="AI Pathshala" className="mb-6 h-10 w-auto" />
        <h1>{title}</h1>
        {text && <p className="mt-1.5">{text}</p>}
        {children}
      </div>
    </main>
  )
}

function useForm(send, onDone) {
  const [values, setValues] = useState({})
  const [state, setState] = useState({ busy: false, message: '', errors: {} })
  const input = (name) => ({ value: values[name] || '', onChange: (e) => setValues({ ...values, [name]: e.target.value }), className: 'field', required: true })
  const submit = async (e) => {
    e.preventDefault()
    setState({ busy: true, message: '', errors: {} })
    try {
      onDone(await send(values))
    } catch (err) {
      setState({ busy: false, ...problem(err) })
    }
  }
  return { values, state, input, submit, fail: (message) => setState({ busy: false, message, errors: {} }) }
}

const Failure = ({ text }) => text ? <p role="alert" className="rounded-md bg-[#fbe3e1] px-4 py-3 text-[#8c241d]">{text}</p> : null

export function SignIn({ onDone, ended }) {
  const { state, input, submit } = useForm((v) => api.post('/login', v), onDone)
  return (
    <Frame title="Sign in" text={ended ? 'You were signed out. Sign in to continue.' : 'Manage the website, messages and subscribers.'}>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <Labeled id="email" label="Email"><input id="email" type="email" autoComplete="username" autoFocus {...input('email')} /></Labeled>
        <Labeled id="password" label="Password"><input id="password" type="password" autoComplete="current-password" {...input('password')} /></Labeled>
        <Failure text={state.message} />
        <button className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <details className="mt-5">
        <summary className="link inline-block cursor-pointer">Forgot your password?</summary>
        <p className="mt-2">Ask an owner to set a new one for you under Accounts. If you are the only owner, the README explains how to set one on the server.</p>
      </details>
    </Frame>
  )
}

export function Setup({ needsCode, onDone }) {
  const { values, state, input, submit, fail } = useForm(({ again, ...v }) => api.post('/setup', v), onDone)
  const check = (e) => {
    if (values.password !== values.again) {
      e.preventDefault()
      fail('The two passwords are not the same.')
    } else submit(e)
  }
  return (
    <Frame title="Create the owner account" text="This is the first account. The owner can manage everything and add other people.">
      <form onSubmit={check} className="mt-6 grid gap-4">
        <Labeled id="name" label="Your name"><input id="name" autoComplete="name" autoFocus {...input('name')} /></Labeled>
        <Labeled id="email" label="Email"><input id="email" type="email" autoComplete="username" {...input('email')} /></Labeled>
        <Labeled id="password" label="Password" hint="10 characters or more."><input id="password" type="password" autoComplete="new-password" minLength={10} {...input('password')} /></Labeled>
        <Labeled id="again" label="Password again"><input id="again" type="password" autoComplete="new-password" {...input('again')} /></Labeled>
        {needsCode && <Labeled id="code" label="Setup code" hint="The value of SETUP_CODE in the backend settings."><input id="code" autoComplete="off" {...input('code')} /></Labeled>}
        <Failure text={state.message} />
        <button className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Creating…' : 'Create account'}</button>
      </form>
    </Frame>
  )
}
