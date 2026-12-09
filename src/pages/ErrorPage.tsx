import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { paths } from '@/lib/paths'

/** Shown if a page crashes, instead of a blank screen */
export default function ErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Something went wrong.'

  return (
    <main id="main" className="grid min-h-dvh place-content-center gap-3 p-6 text-center">
      <h1 className="text-h1">The ravens got lost</h1>
      <p className="text-body text-fg-secondary">{message}</p>
      <Link to={paths.home} className="text-body-medium text-gold hover:underline">
        Back to the feed
      </Link>
    </main>
  )
}
