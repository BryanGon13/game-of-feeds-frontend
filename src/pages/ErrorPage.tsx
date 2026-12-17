import { PageTitle } from '@/components/layout/PageTitle'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { Button } from '@/components/ui/Button'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { CrownIcon } from '@/components/ui/icons'
import { paths } from '@/lib/paths'

/** Shown if a page crashes, instead of a blank screen */
export default function ErrorPage() {
  const error = useRouteError()
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : null

  return (
    <main id="main" className="grid min-h-dvh place-content-center p-6">
      <PageTitle title="Something went wrong" />
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-elevated text-gold">
          <CrownIcon aria-hidden strokeWidth={1.6} className="size-8" />
        </span>
        <h1 className="text-h1 text-fg">The ravens got lost</h1>
        <p className="text-body text-fg-secondary">
          Something went wrong while loading this page. Trying again usually fixes it.
        </p>
        <div className="mt-2 flex gap-3">
          <Button onClick={() => window.location.reload()}>Try again</Button>
          <Link to={paths.home} className={buttonClasses({ variant: 'ghost' })}>
            Back to the feed
          </Link>
        </div>
        {detail && <p className="mt-4 text-caption text-fg-muted">Details: {detail}</p>}
      </div>
    </main>
  )
}
