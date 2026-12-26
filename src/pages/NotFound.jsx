import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PageHeader } from '../components/ui'

export default function NotFound({ what = 'page', to = '/', label = 'Go to the home page' }) {
  const { pathname } = useLocation()
  useEffect(() => {
    const tag = document.createElement('meta')
    tag.name = 'robots'
    tag.content = 'noindex'
    document.head.appendChild(tag)
    return () => tag.remove()
  }, [])
  return (
    <PageHeader title={`We could not find that ${what}`} nepali="भेटिएन" path={pathname} lead="The link may be old, or the address may have a typo.">
      <Link to={to} className="btn btn-primary">{label}</Link>
      <Link to="/contact" className="btn btn-outline">Contact us</Link>
    </PageHeader>
  )
}
