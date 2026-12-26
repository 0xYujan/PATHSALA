import { useEffect } from 'react'
import { site } from '../data/site'

const setMeta = (attr, key, content) => {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

// Sets the title, description, canonical link and structured data for a page.
export default function SEOHead({ title, description, path = '/', crumbs = [] }) {
  const crumbKey = JSON.stringify(crumbs)

  useEffect(() => {
    const fullTitle = title ? `${title} | ${site.name}` : site.name
    const url = `${site.url}${path}`
    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', site.name)
    setMeta('name', 'twitter:card', 'summary')

    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url

    const trail = [['/', 'Home'], ...JSON.parse(crumbKey), ...(path === '/' ? [] : [[path, title]])]
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.text = JSON.stringify([
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: site.name,
        url: site.url,
        email: site.email,
        telephone: site.phone,
        address: { '@type': 'PostalAddress', streetAddress: 'Dhumbarahi', addressLocality: 'Kathmandu', addressCountry: 'NP' },
        sameAs: site.social.map((s) => s.href),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map(([to, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site.url}${to}` })),
      },
    ])
    document.head.appendChild(script)
    return () => script.remove()
  }, [title, description, path, crumbKey])

  return null
}
