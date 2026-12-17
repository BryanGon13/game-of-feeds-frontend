import { PageTitle } from '@/components/layout/PageTitle'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { PostFilters } from '@/api/posts'
import { PostGrid } from '@/components/posts/PostGrid'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EmptyState } from '@/components/ui/EmptyState'
import type { Icon } from '@/components/ui/icons'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useInfinitePosts } from '@/hooks/usePosts'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'

/**
 * A feed of posts picked for the signed-in user (Liked, Following).
 * These pages sit behind RequireAuth, so the user is always known here.
 */
export function MyPostsPage({
  title,
  description,
  filters,
  empty,
}: {
  title: string
  description: string
  filters: (profileId: number) => Omit<PostFilters, 'page'>
  empty: { icon: Icon; title: string; text: ReactNode }
}) {
  const { user } = useCurrentUser()
  const profileId = user?.profile_id ?? null
  const query = useInfinitePosts(profileId === null ? {} : filters(profileId), {
    enabled: profileId !== null,
  })

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageTitle title={title} />
      <div className="flex flex-col gap-1.5">
        <h1 className="text-h1 text-fg">{title}</h1>
        <p className="text-body text-fg-secondary">
          {description}
          {query.total > 0 && ` · ${formatCount(query.total)} posts`}
        </p>
      </div>
      <PostGrid
        query={query}
        label={`${title} posts`}
        empty={
          <EmptyState
            icon={empty.icon}
            title={empty.title}
            action={
              <Link to={paths.home} className={buttonClasses({ variant: 'ghost' })}>
                Explore the feed
              </Link>
            }
          >
            {empty.text}
          </EmptyState>
        }
      />
    </div>
  )
}
