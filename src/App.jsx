import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Outlet, Route, RouterProvider, createBrowserRouter, createRoutesFromElements, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import { ContentProvider, useContent, useList } from './lib/content.jsx'
import Home from './pages/Home.jsx'
import Services from './pages/Services.jsx'
import ServiceDetail from './pages/ServiceDetail.jsx'
import Education from './pages/Education.jsx'
import EducationDetail from './pages/EducationDetail.jsx'
import Research from './pages/Research.jsx'
import ResearchDetail from './pages/ResearchDetail.jsx'
import ResearchLibrary from './pages/ResearchLibrary.jsx'
import Programs from './pages/Programs.jsx'
import ProgramDetail from './pages/ProgramDetail.jsx'
import Partnerships from './pages/Partnerships.jsx'
import Events from './pages/Events.jsx'
import Careers from './pages/Careers.jsx'
import Newsroom from './pages/Newsroom.jsx'
import FutureVision from './pages/FutureVision.jsx'
import KnowledgeHub from './pages/KnowledgeHub.jsx'
import About from './pages/About.jsx'
import Projects from './pages/Projects.jsx'
import Blog from './pages/Blog.jsx'
import BlogPost from './pages/BlogPost.jsx'
import Contact from './pages/Contact.jsx'
import Privacy from './pages/Privacy.jsx'
import NotFound from './pages/NotFound.jsx'
import Broken from './pages/Broken.jsx'

// Loaded only when someone opens /admin.
const Admin = lazy(() => import('./admin/Admin.jsx'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

function Website() {
  const { pathname } = useLocation()
  const redirect = useList('redirects').find((r) => r.from.replace(/\/$/, '') === pathname.replace(/\/$/, ''))
  if (redirect) {
    if (redirect.to.startsWith('/')) return <Navigate to={redirect.to} replace />
    window.location.replace(redirect.to)
    return null
  }
  return (
    <>
      <ScrollManager />
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none"><Outlet /></main>
      <Footer />
    </>
  )
}

function WebsiteWhenReady() {
  const { content, failed, refresh } = useContent()
  if (content) return <Website />
  return (
    <main className="wrap flex min-h-screen flex-col items-start justify-center gap-5">
      {failed ? (
        <>
          <h1>The website did not load</h1>
          <p className="lead" role="alert">Check your connection and try again. If it keeps happening, please come back in a few minutes.</p>
          <button type="button" className="btn btn-primary" onClick={refresh}>Try again</button>
        </>
      ) : <p role="status">Loading…</p>}
    </main>
  )
}

const router = createBrowserRouter(createRoutesFromElements(
  <Route errorElement={<Broken />}>
    <Route path="/admin/*" element={<Suspense fallback={<p role="status" className="p-10">Loading…</p>}><Admin /></Suspense>} />
    <Route element={<WebsiteWhenReady />}>
      <Route path="/" element={<Home />} />
      <Route path="/services" element={<Services />} />
      <Route path="/services/:slug" element={<ServiceDetail />} />
      <Route path="/education" element={<Education />} />
      <Route path="/education/:slug" element={<EducationDetail />} />
      <Route path="/research" element={<Research />} />
      <Route path="/research/:slug" element={<ResearchDetail />} />
      <Route path="/research-library" element={<ResearchLibrary />} />
      <Route path="/programs" element={<Programs />} />
      <Route path="/programs/:slug" element={<ProgramDetail />} />
      <Route path="/partnerships" element={<Partnerships />} />
      <Route path="/events" element={<Events />} />
      <Route path="/careers" element={<Careers />} />
      <Route path="/newsroom" element={<Newsroom />} />
      <Route path="/future-vision" element={<FutureVision />} />
      <Route path="/knowledge-hub" element={<KnowledgeHub />} />
      <Route path="/about" element={<About />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Route>,
))

export default function App() {
  return <ContentProvider><RouterProvider router={router} /></ContentProvider>
}
