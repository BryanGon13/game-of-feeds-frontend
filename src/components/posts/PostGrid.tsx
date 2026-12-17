import type { ReactNode } from 'react'
import { LoadMore } from '@/components/posts/LoadMore'
import { PostCard, PostCardSkeleton } from '@/components/posts/PostCard'
import { toColumns } from '@/components/posts/postLayout'
import { Button } from '@/components/ui/Button'
import { useColumnCount } from '@/hooks/useColumnCount'
import type { useInfinitePosts } from '@/hooks/usePosts'

type PostsQuery = ReturnType<typeof useInfinitePosts>

/** Masonry wall of posts that loads more as you near the bottom */
export function PostGrid({
  query,
  label,
  empty,
}: {
  query: PostsQuery
  /** Names the list for screen readers, e.g. "Latest posts" */
  label: string
  empty: ReactNode
}) {
  const columnCount = useColumnCount()
  const { posts, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    query

  if (isPending) {
    return (
      <output aria-label="Loading posts" className="flex gap-5">
        {Array.from({ length: columnCount }, (_, column) => (
          <div key={column} className="flex min-w-0 flex-1 flex-col gap-5">
            {[0, 1].map((row) => (
              <PostCardSkeleton key={row} index={column + row * 2} />
            ))}
          </div>
        ))}
      </output>
    )
  }

  if (isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 py-14 text-center">
        <p className="text-body text-fg-secondary">We couldn't load the posts.</p>
        <Button variant="ghost" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  if (posts.length === 0) return empty

  return (
    <section aria-label={label}>
      <ul className="flex gap-5">
        {toColumns(posts, columnCount).map((column, index) => (
          // oxlint-disable-next-line no-array-index-key -- columns have no identity besides position
          <li key={index} className="min-w-0 flex-1">
            <ul className="flex flex-col gap-5">
              {column.map((post, row) => (
                <li key={post.id}>
                  <PostCard post={post} priority={row === 0} />
                </li>
              ))}
            </ul>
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
    </section>
  )
}
