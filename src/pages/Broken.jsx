import { useEffect } from 'react'
import { useRouteError } from 'react-router-dom'

// Shown when a page fails to draw. It uses no managed content, because that may be what failed.
export default function Broken() {
  const error = useRouteError()
  useEffect(() => { console.error(error) }, [error])
  return (
    <main className="wrap flex min-h-screen flex-col items-start justify-center gap-5">
      <h1>This page did not open</h1>
      <p className="lead" role="alert">Something went wrong on our side. Load the page again, or go to the home page.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Load again</button>
        <a href="/" className="btn btn-outline">Home page</a>
      </div>
    </main>
  )
}
