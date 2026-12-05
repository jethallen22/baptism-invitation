import { Link, useRouteError } from 'react-router'
import { ErrorState } from '../ui/States'

export function RouteError() {
  const error = useRouteError()
  console.error(error)
  return (
    <main id="main" className="px-5 py-24">
      <ErrorState title="This page could not load" message="Please refresh, or return to the invitation." />
      <p className="text-center">
        <Link to="/" className="btn btn-primary">Back to the invitation</Link>
      </p>
    </main>
  )
}

export function NotFound() {
  return (
    <main id="main" className="px-5 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-5xl">This page wandered off</h1>
      <Link to="/" viewTransition className="btn btn-primary mt-8">Back to the invitation</Link>
    </main>
  )
}
