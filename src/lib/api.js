import axios from 'axios'

// Set VITE_API_URL in .env.local to point the site at another backend.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: API_URL, timeout: 15000 })

export const getContent = () => api.get('/content').then((r) => r.data)

// `extra` comes from the hidden field in Trap.jsx.
export const sendMessage = ({ name, email, message, extra = '' }) =>
  api.post('/contact', { name: name.trim(), email: email.trim(), message: message.trim(), extra })

export const subscribe = (email, extra = '') => api.post('/subscribe', { email: email.trim(), extra })

export const getPosts = () => api.get('/blogs').then((r) => r.data)

export const getPost = (slug) => api.get(`/blogs/${encodeURIComponent(slug)}`).then((r) => r.data)

// Uploaded files are stored as /media/name and served by the backend.
export const mediaUrl = (src) => (src?.startsWith('/media/') ? API_URL + src : src)
