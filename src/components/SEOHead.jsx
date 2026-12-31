import { useEffect } from 'react'
import { mediaUrl } from '../lib/api'
import { useCompany, usePage } from '../lib/content'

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
// `seoTitle` replaces the title in search results. In production the server writes the same
// title, description and picture into the page first (see Backend/app/website.py).
export default function SEOHead({ title, seoTitle, description, path = '/', crumbs = [], image }) {
  const site = useCompany()
  const social = usePage('company').social.items
  const picture = mediaUrl((image || site.share)?.src) || '/share.png'
  const crumbKey = JSON.stringify(crumbs)

  useEffect(() => {
    const fullTitle = `${seoTitle || title} | ${site.name}`
    const base = site.url.replace(/\/$/, '')
    const url = `${base}${path}`
    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', site.name)
    setMeta('property', 'og:image', new URL(picture, `${base}/`).href)
    setMeta('name', 'twitter:card', 'summary_large_image')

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
        url: base,
        email: site.email,
        telephone: site.phone,
        address: site.address,
        sameAs: social.map((s) => s.href),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map(([to, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${base}${to}` })),
      },
    ])
    document.head.appendChild(script)
    return () => script.remove()
  }, [title, seoTitle, description, path, crumbKey, site, social, picture])

  return null
}
