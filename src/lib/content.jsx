import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { getContent } from './api'

// All text, lists and settings come from the backend, where admins edit them.
// The last copy is kept in the browser, so that later visits start at once. A copy from another
// build is not used, because it can lack fields that the pages of this build need.
const STORE = 'pathshala-content'
const Content = createContext(null)

const readCopy = () => {
  try {
    const { build, content } = JSON.parse(localStorage.getItem(STORE))
    return build === __BUILD__ ? content : null
  } catch { return null }
}

// Lets any text say {phone}, {email}, {address}, {replyTime} or {name}.
const fillIn = (value, details) => {
  if (typeof value === 'string') return value.replace(/\{(name|phone|email|address|replyTime)\}/g, (_, key) => details[key])
  if (Array.isArray(value)) return value.map((v) => fillIn(v, details))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillIn(v, details)]))
  return value
}

export function ContentProvider({ children }) {
  const [raw, setRaw] = useState(readCopy)
  const [failed, setFailed] = useState(false)
  // False while the copy from an earlier visit is shown and the current content is on its way.
  const [checked, setChecked] = useState(false)

  const refresh = useCallback(async () => {
    setFailed(false)
    try {
      const fresh = await getContent()
      setRaw((old) => (JSON.stringify(old) === JSON.stringify(fresh) ? old : fresh))
      try { localStorage.setItem(STORE, JSON.stringify({ build: __BUILD__, content: fresh })) } catch { /* Storage is full or turned off. */ }
    } catch {
      setFailed(true)
    } finally {
      setChecked(true)
    }
  }, [])
  useEffect(() => { refresh() }, [refresh])

  const content = useMemo(() => raw && fillIn(raw, raw.pages.company.company), [raw])

  // Before the page is painted, so that the default colors never flash.
  useLayoutEffect(() => {
    if (!content) return
    for (const [name, color] of Object.entries(content.pages.colors.colors)) document.documentElement.style.setProperty(`--color-${name}`, color)
  }, [content])

  const value = useMemo(() => ({ content, failed, checked, refresh }), [content, failed, checked, refresh])
  return <Content.Provider value={value}>{children}</Content.Provider>
}

export const useContent = () => useContext(Content)
export const usePage = (key) => useContent().content.pages[key]
export const useList = (name) => useContent().content.collections[name]
export const useCompany = () => usePage('company').company
export const useLabels = () => usePage('labels')
