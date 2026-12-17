import { PageTitle } from '@/components/layout/PageTitle'
import { Link } from 'react-router'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { paths } from '@/lib/paths'

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 text-center">
      <PageTitle title="Page not found" />
      <p aria-hidden className="font-display text-[7rem] leading-none text-gold/25">
        404
      </p>
      <h1 className="text-h1 text-fg">This page is lost beyond the Wall</h1>
      <p className="text-body text-fg-secondary">
        The page you’re looking for doesn’t exist, or it has moved.
      </p>
      <div className="mt-2 flex gap-3">
        <Link to={paths.home} className={buttonClasses({})}>
          Back to the feed
        </Link>
        <Link to={paths.houses} className={buttonClasses({ variant: 'ghost' })}>
          Explore the houses
        </Link>
      </div>
    </section>
  )
}
