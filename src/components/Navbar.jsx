import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import logo from '../assets/logo.png'
import { mediaUrl } from '../lib/api'
import { useCompany, useLabels, useList, usePage } from '../lib/content'
import { Action, Go } from './Go'

// Columns can list everything of one kind, so that new pages appear in the menu by themselves.
function useMenus() {
  const { items } = usePage('navigation').menu
  const groups = useList('serviceGroups')
  const lists = { services: useList('services'), education: useList('education'), researchAreas: useList('researchAreas') }
  const paths = { services: '/services', education: '/education', researchAreas: '/research' }
  const links = (source, keep = () => true) => lists[source].filter(keep).map((i) => ({ to: `${paths[source]}/${i.slug}`, label: i.title }))
  return items.map((menu) => ({
    ...menu,
    columns: menu.columns.flatMap((column) => {
      if (column.source === 'links') return [column]
      if (column.source === 'services') return groups.map((g) => ({ title: g.title, links: links('services', (s) => s.group === g.slug) }))
      return [{ title: column.title, links: links(column.source) }]
    }).filter((column) => column.links.length > 0),
  }))
}

const isCurrent = (menu, pathname) =>
  pathname === menu.to ||
  pathname.startsWith(`${menu.to}/`) ||
  menu.columns.some((c) => c.links.some((l) => `${pathname}/`.startsWith(`${l.to.split('#')[0]}/`)))

export default function Navbar() {
  const menus = useMenus()
  const { button } = usePage('navigation').menu
  const { name, logo: ownLogo } = useCompany()
  const labels = useLabels().general
  const [openMenu, setOpenMenu] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const { pathname, hash } = useLocation()
  const header = useRef(null)

  useEffect(() => {
    setOpenMenu(null)
    setDrawer(false)
  }, [pathname, hash])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpenMenu(null)
      setDrawer(false)
    }
    const onPointer = (e) => {
      if (!header.current?.contains(e.target)) setOpenMenu(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawer])

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-line bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
        <Link to="/" className="shrink-0">
          <img src={ownLogo ? mediaUrl(ownLogo.src) : logo} alt={`${name}, home`} width={ownLogo ? undefined : 996} height={ownLogo ? undefined : 284} className="h-9 w-auto lg:h-10" />
        </Link>

        <nav aria-label="Main" className="hidden self-stretch lg:flex">
          {menus.map((menu) => {
            const open = openMenu === menu.label
            const current = isCurrent(menu, pathname)
            return (
              <div key={menu.label} className="relative flex">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenMenu(open ? null : menu.label)}
                  className={`flex items-center gap-1 border-b-4 px-3.5 pt-1 font-medium xl:px-4 ${
                    open || current ? 'border-accent text-accent' : 'border-transparent text-ink hover:text-accent'
                  }`}
                >
                  {menu.label}
                  <ChevronDown size={16} aria-hidden="true" className={open ? 'rotate-180' : ''} />
                </button>
                {open && (
                  <div
                    className={`absolute top-full rounded-b-md bg-white p-7 shadow-[0_18px_40px_-12px_rgb(15_53_56/0.35)] ${
                      menu.columns.length > 2 ? 'left-0 w-[42rem] -translate-x-1/4' : 'left-0 w-[30rem]'
                    }`}
                  >
                    <div className="grid grid-cols-2 gap-x-8 gap-y-7">
                      {menu.columns.map((column) => (
                        <div key={column.title || column.links[0].to}>
                          {column.title && <p className="mb-2 font-semibold text-ink">{column.title}</p>}
                          <ul>
                            {column.links.map((link) => (
                              <li key={link.to}>
                                <Go to={link.to} className="block py-1 leading-snug hover:text-accent hover:underline">{link.label}</Go>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <Go to={menu.to} className="link mt-6 inline-block">{menu.all}</Go>
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <Action button={button} className="btn btn-primary hidden lg:inline-flex" />

        <button
          type="button"
          onClick={() => setDrawer((v) => !v)}
          aria-expanded={drawer}
          aria-controls="mobile-menu"
          className="-mr-2 inline-flex h-12 items-center gap-2 px-2 font-semibold text-ink lg:hidden"
        >
          {drawer ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          {drawer ? labels.close : labels.menu}
        </button>
      </div>

      {drawer && (
        <nav id="mobile-menu" aria-label="Main" className="fixed inset-x-0 bottom-0 top-[4.5rem] overflow-y-auto bg-white lg:hidden">
          <div className="wrap pb-10 pt-2">
            {menus.map((menu) => (
              <details key={menu.label} className="border-b border-line">
                <summary className="flex min-h-14 items-center justify-between font-display text-xl font-semibold text-ink">
                  {menu.label}
                  <ChevronDown aria-hidden="true" className="turn text-accent" />
                </summary>
                <ul className="pb-4">
                  <li><Go to={menu.to} className="block py-2 font-semibold text-accent">{menu.all}</Go></li>
                  {menu.columns.flatMap((c) => c.links).map((link) => (
                    <li key={link.to}><Go to={link.to} className="block py-2">{link.label}</Go></li>
                  ))}
                </ul>
              </details>
            ))}
            <Action button={button} className="btn btn-primary mt-6 w-full" />
          </div>
        </nav>
      )}
    </header>
  )
}
