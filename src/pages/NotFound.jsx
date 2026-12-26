import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { PageTop } from '../components/ui'
import { useContent, usePage } from '../lib/content'

export default function NotFound() {
  const { pathname } = useLocation()
  const page = usePage('notFound')
  // A page that was added since the last visit may still be on its way.
  const { checked } = useContent()
  useEffect(() => {
    const tag = document.createElement('meta')
    tag.name = 'robots'
    tag.content = 'noindex'
    document.head.appendChild(tag)
    return () => tag.remove()
  }, [])
  if (!checked) return <p role="status" className="wrap min-h-[60vh] py-24">Loading…</p>
  return <PageTop page={page} path={pathname} />
}
