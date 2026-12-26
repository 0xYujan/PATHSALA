import axios from 'axios'
import { API_URL } from '../lib/api'

const http = axios.create({ baseURL: `${API_URL}/admin`, timeout: 30000, withCredentials: true, headers: { 'X-Admin': '1' } })

// Admin.jsx listens for this to show the sign-in page when a session ends.
export const SIGNED_OUT = 'pathshala-signed-out'
http.interceptors.response.use((r) => r.data, (err) => {
  if (err.response?.status === 401 && !['/login', '/me'].includes(err.config.url)) window.dispatchEvent(new Event(SIGNED_OUT))
  return Promise.reject(err)
})

export default http
export const download = (path) => `${API_URL}/admin${path}`
export const upload = (file) => http.post('/media', file, { params: { name: file.name }, timeout: 0, headers: { 'Content-Type': 'application/octet-stream' } })

// Turns a failed request into { message, errors }. `errors` maps field paths to messages.
export function problem(err) {
  const detail = err.response?.data?.detail
  if (!err.response) return { message: 'The server did not answer. Check that the backend is running, then try again.', errors: {} }
  if (typeof detail === 'string') return { message: detail, errors: {} }
  if (Array.isArray(detail)) {
    const errors = Object.fromEntries(detail.map((d) => [d.loc.slice(1).join('.'), readable(d)]))
    return { message: Object.values(errors)[0], errors }
  }
  if (detail?.errors) return detail
  return { message: 'Something went wrong. Please try again.', errors: {} }
}

const readable = ({ type, ctx, loc }) => {
  const name = { name: 'The name', password: 'The password', email: 'The email' }[loc.at(-1)] || 'This'
  if (type === 'string_too_short') return `${name} needs ${ctx.min_length} characters or more.`
  if (type === 'string_too_long') return `${name} can have ${ctx.max_length} characters at most.`
  if (loc.at(-1) === 'email') return 'Enter a valid email address.'
  return `${name} is not valid.`
}
