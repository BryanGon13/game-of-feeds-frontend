import { Link } from 'react-router'
import { paths } from '@/lib/paths'

export default function NotFoundPage() {
  return (
    <section className="flex flex-col items-start gap-3">
      <p className="text-label text-ember">404</p>
      <h1 className="text-h1">This page is lost beyond the Wall</h1>
      <p className="text-body text-fg-secondary">The page you’re looking for doesn’t exist.</p>
      <Link to={paths.home} className="text-body-medium text-gold hover:underline">
        Back to the feed
      </Link>
    </section>
  )
}
