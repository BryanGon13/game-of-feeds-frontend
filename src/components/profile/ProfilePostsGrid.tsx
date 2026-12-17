import { Link } from 'react-router'
import { LoadMore } from '@/components/posts/LoadMore'
import { postAlt } from '@/components/posts/postLayout'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { CommentIcon, HeartIcon, ImageIcon } from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { useInfinitePosts } from '@/hooks/usePosts'
import { optimizeImage } from '@/lib/cloudinary'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'

const gridClasses = 'grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4'

/** Every post by one person as a square grid: 4 across on desktop, 3 on tablet, 2 on phone */
export function ProfilePostsGrid({
  profileId,
  name,
  isOwner,
}: {
  profileId: number
  name: string
  isOwner: boolean
}) {
  const {
    posts,
    total,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfinitePosts({ profileId })

  return (
    <section aria-labelledby="all-posts" className="flex flex-col gap-4">
      <h2 id="all-posts" className="text-h2 text-fg">
        All posts{total > 0 && ' '}
        {total > 0 && <span className="text-fg-muted">({formatCount(total)})</span>}
      </h2>

      {isPending ? (
        <output aria-label="Loading posts" className={gridClasses}>
          {Array.from({ length: 8 }, (_, key) => (
            <Skeleton key={key} className="aspect-square rounded-xl" />
          ))}
        </output>
      ) : isError ? (
        <div role="alert" className="flex items-center gap-3 text-body text-fg-secondary">
          We couldn't load the posts.
          <Button variant="ghost" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title={isOwner ? 'You haven’t posted yet' : `${name} hasn’t posted yet`}
        >
          {isOwner ? 'Your posts will show up here.' : 'Check back soon.'}
        </EmptyState>
      ) : (
        <>
          <ul className={gridClasses}>
            {posts.map((post) => (
              <li key={post.id}>
                <Link
                  to={paths.post(post.id)}
                  className="group relative block aspect-square overflow-hidden rounded-xl bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                >
                  <img
                    src={optimizeImage(post.image, 320)}
                    alt={postAlt(post)}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  {/* Likes and comments appear on hover (and keyboard focus) */}
                  <span className="absolute inset-0 flex items-center justify-center gap-5 bg-base/60 text-body-medium text-fg opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                    <span className="flex items-center gap-1.5">
                      <HeartIcon aria-hidden strokeWidth={1.8} className="size-5" />
                      {formatCount(post.likes_count)}
                      <span className="sr-only">likes</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CommentIcon aria-hidden strokeWidth={1.8} className="size-5" />
                      {formatCount(post.comments_count)}
                      <span className="sr-only">comments</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {hasNextPage && (
            <LoadMore
              label="Load more posts"
              loading={isFetchingNextPage}
              onLoadMore={() => void fetchNextPage()}
            />
          )}
        </>
      )}
    </section>
  )
}
