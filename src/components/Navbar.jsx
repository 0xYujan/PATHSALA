import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import logo from '../assets/logo.png'
import { menus } from '../data/navigation'

const isCurrent = (menu, pathname) =>
  pathname === menu.to ||
  pathname.startsWith(`${menu.to}/`) ||
  menu.columns.some((c) => c.links.some((l) => `${pathname}/`.startsWith(`${l.to.split('#')[0]}/`)))

export default function Navbar() {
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
          <img src={logo} alt="A and I Pathshala Global, home" width="996" height="284" className="h-9 w-auto lg:h-10" />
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
                  className={`flex items-center gap-1 border-t-4 px-3.5 pb-1 font-medium xl:px-4 ${
                    open || current ? 'border-blue text-blue' : 'border-transparent text-ink hover:text-blue'
                  }`}
                >
                  {menu.label}
                  <ChevronDown size={16} aria-hidden="true" className={open ? 'rotate-180' : ''} />
                </button>
                {open && (
                  <div
                    className={`absolute top-full rounded-b-md border-t-4 border-blue bg-white p-7 shadow-[0_18px_40px_-12px_rgb(13_29_58/0.3)] ${
                      menu.columns.length > 2 ? 'left-0 w-[42rem] -translate-x-1/4' : 'left-0 w-[30rem]'
                    }`}
                  >
                    <div className="grid grid-cols-2 gap-x-8 gap-y-7">
                      {menu.columns.map((column) => (
                        <div key={column.title}>
                          <p className="mb-2 font-semibold text-ink">{column.title}</p>
                          <ul>
                            {column.links.map((link) => (
                              <li key={link.to}>
                                <Link to={link.to} className="block py-1 leading-snug hover:text-blue hover:underline">{link.label}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <Link to={menu.to} className="link mt-6 inline-block">{menu.all}</Link>
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <Link to="/contact" className="btn btn-primary hidden lg:inline-flex">Contact us</Link>

        <button
          type="button"
          onClick={() => setDrawer((v) => !v)}
          aria-expanded={drawer}
          aria-controls="mobile-menu"
          className="-mr-2 inline-flex h-12 items-center gap-2 px-2 font-semibold text-ink lg:hidden"
        >
          {drawer ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          {drawer ? 'Close' : 'Menu'}
        </button>
      </div>

      {drawer && (
        <nav id="mobile-menu" aria-label="Main" className="fixed inset-x-0 bottom-0 top-[4.5rem] overflow-y-auto bg-white lg:hidden">
          <div className="wrap pb-10 pt-2">
            {menus.map((menu) => (
              <details key={menu.label} className="border-b border-line">
                <summary className="flex min-h-14 items-center justify-between font-display text-xl font-semibold text-ink">
                  {menu.label}
                  <ChevronDown aria-hidden="true" className="turn text-blue" />
                </summary>
                <ul className="pb-4">
                  <li><Link to={menu.to} className="block py-2 font-semibold text-blue">{menu.all}</Link></li>
                  {menu.columns.flatMap((c) => c.links).map((link) => (
                    <li key={link.to}><Link to={link.to} className="block py-2">{link.label}</Link></li>
                  ))}
                </ul>
              </details>
            ))}
            <Link to="/contact" className="btn btn-primary mt-6 w-full">Contact us</Link>
          </div>
        </nav>
      )}
    </header>
  )
}
